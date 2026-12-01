# yolo_detect.py
# Final pipeline: YOLO Detect -> Full OCR -> Advanced Contextual Matching -> Sheets
# This version prioritizes finding the numerical text directly using keywords/location.

import os
import io
import re
import math
import time
import shutil
import numpy as np
from collections import defaultdict
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload
import gspread
from ultralytics import YOLO
import easyocr
import cv2
from PIL import Image

# ---------------- CONFIG (REUSED FROM YOUR CODE) ----------------
DRIVE_FOLDER_ID = os.environ.get("GOOGLE_DRIVE_FOLDER_ID", "")
SPREADSHEET_ID = os.environ.get("GOOGLE_SPREADSHEET_ID", "") # Using your sheet ID
SHEET_NAME = "Sheet1"
SERVICE_ACCOUNT_FILE = os.environ.get("GOOGLE_SERVICE_ACCOUNT_FILE", "service_account.json")
MODEL_LOCAL = os.environ.get("YOLO_MODEL_PATH", "best.pt")         
TEMP_DIR = "temp_images"
DELETE_AFTER_UPLOAD = False    

YOLO_CONF = 0.35                
OCR_LANGS = ['en']              

USE_GPU = True

# --- NEW DEBUG CONFIGURATION ---
SAVE_DEBUG_DATA = True # Set to True to save OCR output and extracted data locally
DEBUG_OUTPUT_DIR = "debug_runs"
# ----------------------------------------

# Class mapping (exact mapping you provided)
CLASS_MAP = {
    0: "comment_icon",
    1: "follow_button",
    2: "like_icon",
    3: "repost_icon",
    4: "share_icon",
    5: "view_icon"
}

# --- COORDINATE DEFINITIONS FOR TARGET OCR BOXES ---

# Offsets for the RIGHT SIDEBAR ICONS (comment, repost, share) - USED FOR PROXIMITY SEARCH
SIDEBAR_SEARCH_PARAMS = {
    "MAX_VERTICAL_GAP": 100,         # Max distance from icon bottom (y2) to number center
    "HORIZONTAL_TOL_RATIO": 4.0,     # Tolerance for horizontal search area
    "VERTICAL_ALIGN_TOL": 20         # New: Tolerance for vertical alignment with icon center
}

# Offsets for the BOTTOM PANEL ICONS (like_icon, view_icon) - USED FOR STRICT CROPPING
# The number is horizontally adjacent to the icon (x_max of icon -> x_min of count).
BOTTOM_PANEL_CROP = {
    "X_OFFSET_FROM_ICON_RIGHT": 5,  
    "WIDTH_PIXELS": 250,            
    "HEIGHT_PIXELS": 50             
}
# ---------------- helpers ----------------
def init_google_services():
    if not DRIVE_FOLDER_ID or not SPREADSHEET_ID:
        raise ValueError("Set GOOGLE_DRIVE_FOLDER_ID and GOOGLE_SPREADSHEET_ID environment variables before running.")
    """Initializes Google Drive and Sheets API clients."""
    scopes = ['https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/spreadsheets']
    creds = Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=scopes)
    drive_svc = build('drive', 'v3', credentials=creds)
    sheets_client = gspread.authorize(creds)
    sheet = sheets_client.open_by_key(SPREADSHEET_ID).worksheet(SHEET_NAME)
    return drive_svc, sheet, creds

def list_images_in_folder(drive_svc, folder_id):
    """Lists image files in the specified Drive folder."""
    items = []
    page_token = None
    q = f"'{folder_id}' in parents and trashed = false and mimeType contains 'image/'"
    while True:
        resp = drive_svc.files().list(q=q, fields="nextPageToken, files(id,name,webViewLink,mimeType)", pageToken=page_token).execute()
        items += resp.get('files', [])
        page_token = resp.get('nextPageToken', None)
        if not page_token:
            break
    return items

def download_file_bytes(drive_svc, file_id):
    """Downloads a file's content as bytes from Drive."""
    request = drive_svc.files().get_media(fileId=file_id)
    fh = io.BytesIO()
    downloader = MediaIoBaseDownload(fh, request)
    done = False
    while not done:
        status, done = downloader.next_chunk()
    fh.seek(0)
    return fh.read()

def download_drive_images(drive_svc, files, out_dir):
    """Downloads images from Drive to a local temporary directory."""
    os.makedirs(out_dir, exist_ok=True)
    results = []
    for f in files:
        fid = f['id']
        name = f['name']
        try:
            data = download_file_bytes(drive_svc, fid)
            path = os.path.join(out_dir, name)
            with open(path, 'wb') as wf:
                wf.write(data)
            results.append({'id': fid, 'name': name, 'path': path, 'webViewLink': f.get('webViewLink')})
        except Exception as e:
            print(f"Error downloading {name}: {e}")
    return results

def try_download_model_from_drive(drive_svc, folder_id, local_name="best.pt"):
    """Downloads the YOLO model from Drive if it's not present locally."""
    q = f"'{folder_id}' in parents and trashed=false and name contains '.pt'"
    resp = drive_svc.files().list(q=q, fields="files(id,name)").execute()
    files = resp.get('files', [])
    if not files:
        return False
    # pick first .pt
    f = files[0]
    print(f"📥 Downloading model from Drive: {f['name']}")
    try:
        data = download_file_bytes(drive_svc, f['id'])
        with open(local_name, 'wb') as mf:
            mf.write(data)
        print(f"✅ Model downloaded to {local_name}")
        return True
    except Exception as e:
        print(f"❌ Failed to download model: {e}")
        return False

# ---------------- OCR/Parsing helpers ----------------
def parse_number_candidate(s):
    """
    Accepts strings like '98,765', '98k', '1.2M' and returns integer if possible, else None.
    Handles commas, periods, and k/m suffixes.
    """
    if not s: 
        return None
    s = s.strip().lower()
    
    # Clean the string, keeping only digits, commas, periods, k, and m
    s = re.sub(r'[^\d.,km]', '', s)
    if not s:
        return None

    try:
        # Check for k or m suffix
        suffix_match = re.match(r'^([\d.,]+)([km])$', s)
        if suffix_match:
            # Remove all separators for final conversion, as EasyOCR may mistake them for digits
            num_str = suffix_match.group(1).replace(',', '').replace('.', '') 
            multiplier = 1000 if suffix_match.group(2) == 'k' else 1_000_000
            val = float(num_str)
            return int(val * multiplier)
        
        # Check for simple number (may contain commas or periods)
        cleaned_s = s.replace(',', '').replace('.', '') # Remove all non-digit separators for final conversion
        if cleaned_s.isdigit():
            return int(cleaned_s)

    except Exception:
        # Catch conversion errors (e.g., multiple periods)
        return None
    
    return None

def choose_best_number(candidates):
    """
    Chooses the best numeric candidate based on proximity to the icon and magnitude.
    For Proximity search (Sidebar): this logic is used.
    """
    if not candidates:
        return None, None
    
    # 1. Prefer candidates that successfully parsed into a significant integer (e.g., > 100)
    exacts = [c for c in candidates if isinstance(c['num'], int) and c['num'] > 100]
    if exacts:
        # Sort by: 1. Lowest distance (nearest), 2. Highest number (prefer larger, less likely to be noise)
        exacts.sort(key=lambda x: (x.get('distance', 9999), -x['num']))
        best = exacts[0]
        return best['num'], best['text']
    
    # 2. Fallback to any integer (could be single-digit like '3' for comments/shares)
    ints = [c for c in candidates if isinstance(c['num'], int)]
    if ints:
        ints.sort(key=lambda x: (x.get('distance', 9999), -x['num']))
        b = ints[0]
        return b['num'], b['text']
        
    # 3. Fallback to the nearest raw text candidate
    if candidates:
        candidates.sort(key=lambda x: x.get('distance', 9999))
        return None, candidates[0]['text']
        
    return None, None

def box_center(b):
    x1,y1,x2,y2 = b
    return ((x1+x2)/2.0, (y1+y2)/2.0)

# ---------------- NEW HYBRID LOGIC ----------------

def calculate_crop_box(icon_box: list, icon_name: str, img_dims: tuple) -> tuple:
    """Calculates the target bounding box (x_min, y_min, x_max, y_max) for the count."""
    
    # Bottom Panel Crop Parameters (now in global scope)
    cfg = {
        "X_OFFSET_FROM_ICON_RIGHT": 5,  
        "WIDTH_PIXELS": 250,            
        "HEIGHT_PIXELS": 50             
    }
    
    x1, y1, x2, y2 = icon_box
    
    if icon_name in ['like_icon', 'view_icon']:
        icon_center_y = (y1 + y2) / 2.0 

        crop_x_min = x2 + cfg["X_OFFSET_FROM_ICON_RIGHT"]
        crop_x_max = crop_x_min + cfg["WIDTH_PIXELS"]
        
        # Align the crop box center vertically with the icon center
        crop_y_min = icon_center_y - (cfg["HEIGHT_PIXELS"] / 2.0)
        crop_y_max = icon_center_y + (cfg["HEIGHT_PIXELS"] / 2.0)
        
    else:
        # Not applicable for sidebar icons in this approach (handled by proximity search)
        return None

    # Clip coordinates to be within image bounds
    h_img, w_img = img_dims
    crop_x_min = max(0, crop_x_min)
    crop_y_min = max(0, crop_y_min)
    crop_x_max = min(w_img, crop_x_max)
    crop_y_max = min(h_img, crop_y_max)
    
    # Ensure min < max
    if crop_x_max <= crop_x_min or crop_y_max <= crop_y_min:
        return None
    
    # Return as integer tuple (left, top, right, bottom)
    return (int(crop_x_min), int(crop_y_min), int(crop_x_max), int(crop_y_max))


def find_ocr_candidates_below_sidebar(icon_box, ocr_boxes, max_vertical_gap, max_horizontal_tol_ratio, vertical_align_tol):
    """
    Finds OCR boxes for SIDEBAR icons based on proximity (Approach 1 logic).
    
    FIXED: The function signature is corrected to match the keyword arguments passed.
    """
    x1, y1, x2, y2 = icon_box
    icon_center_x = (x1 + x2) / 2.0
    icon_center_y = (y1 + y2) / 2.0 # NEW: Calculate icon center Y
    icon_w = x2 - x1

    candidates = []
    # Horizontal tolerance is based on the icon width
    horiz_tol = max(icon_w * max_horizontal_tol_ratio, 40) 

    for ob in ocr_boxes:
        ox1, oy1, ox2, oy2 = ob['bbox']
        ocr_center_x = (ox1 + ox2) / 2.0
        ocr_center_y = (oy1 + oy2) / 2.0 # NEW: Calculate OCR center Y
        
        # 1. Horizontal Check: Text center must be close to icon center
        if abs(ocr_center_x - icon_center_x) <= horiz_tol:
            
            # 2. Vertical Check: Look for number either directly below the icon OR vertically aligned with it.
            # Condition A: Text is slightly below the icon's bottom edge (original logic)
            is_below = (ocr_center_y >= y2) and (ocr_center_y <= y2 + max_vertical_gap)
            
            # Condition B (New & Improved): Text center is horizontally aligned with the icon (often true for small numbers)
            is_aligned_vertically = abs(ocr_center_y - icon_center_y) <= vertical_align_tol
            
            # If either condition is met, consider it a candidate
            if is_below or is_aligned_vertically:
                # Use the vertical distance from the ICON's center to prioritize
                dist = abs(ocr_center_y - icon_center_y) 
                
                candidates.append({'text': ob['text'], 'num': parse_number_candidate(ob['text']), 'distance': dist, 'bbox': ob['bbox']})

    # sort by distance then larger numbers first
    candidates.sort(key=lambda c: (c['distance'], - (c['num'] or 0)))
    return candidates

def extract_bottom_panel_metrics_via_crop(img_pil, icon_det, img_dims, reader):
    """
    Strict crop and OCR for the bottom panel (Likes, Views).
    This function replaces the reliance on relative coordinates with a much larger, safer crop.
    """
    icon_name = CLASS_MAP.get(icon_det['class_id'])
    icon_box = icon_det['box']
    
    # Calculate the fixed crop area relative to the icon
    crop_box = calculate_crop_box(icon_box, icon_name, img_dims)
    
    if crop_box:
        try:
            # Crop the image strictly to the number area
            cropped_img = img_pil.crop(crop_box)
            cropped_img_np = np.array(cropped_img.convert('RGB'))
            
            # Run EasyOCR on the tightly cropped image
            # Detail=0 returns only the raw text string, which is what we need for parsing
            ocr_result_tiny = reader.readtext(cropped_img_np, detail=0, batch_size=1) 
            
            raw_text = ocr_result_tiny[0] if ocr_result_tiny else ""
            num = parse_number_candidate(raw_text)
            
            return str(num) if num is not None else raw_text
            
        except Exception as e:
            # print(f"Error during crop/OCR for {icon_name}: {e}") # Optional debug
            return ""
    return ""


# ---------------- main processing ----------------
def process_once(drive_svc, sheet):
    """Main function to run the detection, OCR, and upload process."""
    
    # --- DEBUG SETUP ---
    if SAVE_DEBUG_DATA:
        os.makedirs(DEBUG_OUTPUT_DIR, exist_ok=True)
    
    # Ensure model exists
    if not os.path.exists(MODEL_LOCAL):
        print(f"Local model not found: {MODEL_LOCAL}")
        ok = try_download_model_from_drive(drive_svc, DRIVE_FOLDER_ID, MODEL_LOCAL)
        if not ok:
            raise SystemExit("Model not present locally and couldn't download from Drive.")

    # Init YOLO and OCR, explicitly setting GPU usage
    print("Loading YOLO model...")
    yolo_device = '0' if USE_GPU else 'cpu' 
    model = YOLO(MODEL_LOCAL)

    print("Initializing EasyOCR reader...")
    reader = easyocr.Reader(OCR_LANGS, gpu=USE_GPU) 

    # list images in folder
    files = list_images_in_folder(drive_svc, DRIVE_FOLDER_ID)
    if not files:
        print("No images found in the Drive folder.")
        return

    print(f"📸 Found {len(files)} images in Drive folder.")
    downloaded = download_drive_images(drive_svc, files, TEMP_DIR)

    # prepare sheet header if empty
    try:
        rows_existing = sheet.get_all_values()
    except Exception as e:
        print(f"Sheet read error: {e}")
        rows_existing = []
        
    if not rows_existing or len(rows_existing) == 0:
        header = ["Drive Link", "Username", "Views", "Likes", "Comments", "Reposts", "Shares"]
        try:
            sheet.append_row(header)
        except Exception as e:
             print(f"Could not write header to sheet: {e}")

    # Process images one-by-one
    for meta in downloaded:
        img_path = meta['path']
        web_link = meta.get('webViewLink') or f"https://drive.google.com/file/d/{meta['id']}/view"
        print(f"\n🔍 Processing {img_path}")

        # Open image using PIL for cropping, and OpenCV for detection input (if necessary)
        try:
            img_pil = Image.open(img_path)
            img_bgr = cv2.imread(img_path) # Used for YOLO and conversion if needed
        except Exception as e:
            print(f"Failed to read image {img_path}: {e}")
            continue
            
        if img_bgr is None: continue

        h_img, w_img = img_bgr.shape[:2]
        
        # Run YOLO detection, forcing GPU/CPU usage
        res = model(img_path, conf=YOLO_CONF, device=yolo_device, verbose=False)
        r = res[0]
        
        detections = []
        if hasattr(r, 'boxes') and r.boxes is not None and len(r.boxes) > 0:
            try:
                # Standard ultralytics output extraction
                xy = r.boxes.xyxy.cpu().numpy()
                cls_ids = r.boxes.cls.cpu().numpy()
                confs = r.boxes.conf.cpu().numpy()
                for box, cid, conf in zip(xy, cls_ids, confs):
                    detections.append({'box': [float(box[0]), float(box[1]), float(box[2]), float(box[3])],
                                       'class_id': int(cid), 'conf': float(conf)})
            except Exception as e:
                print(f"YOLO box data parsing failed: {e}")
                
        if not detections:
            print(f"No valid detections for {img_path}")
            
        # Organise detections by class name
        det_by_class = defaultdict(list)
        for d in detections:
            cname = CLASS_MAP.get(d['class_id'], f"cls_{d['class_id']}")
            det_by_class[cname].append(d) # Store the entire detection dictionary

        # Extracted data structure
        extracted = {'Username': None, 'Views': None, 'Likes': None, 'Comments': None, 'Reposts': None, 'Shares': None}
        
        # We need the full OCR run for username/sidebar text matching, so run it now
        ocr_results_full = reader.readtext(img_bgr, detail=1)
        ocr_boxes = []
        for bbox, text, prob in ocr_results_full:
            xs = [p[0] for p in bbox]
            ys = [p[1] for p in bbox]
            x1,x2 = min(xs), max(xs)
            y1,y2 = min(ys), max(ys)
            cx, cy = ( (x1+x2)/2.0, (y1+y2)/2.0 )
            ocr_boxes.append({'bbox':[x1,y1,x2,y2], 'text':text.strip(), 'prob':prob, 'cx':cx, 'cy':cy})


        # --- Username Extraction Logic ---
        username_candidate = None
        follow_boxes = det_by_class.get('follow_button', [])
        
        # The complex username logic goes here, using ocr_boxes and follow_boxes
        for fb_det in follow_boxes:
            fb = fb_det['box']
            x1,y1,x2,y2 = map(int, fb)
            lx1 = max(0, x1 - 450)
            lx2 = max(1, x1 - 5)
            ly1 = max(0, y1 - 80)
            ly2 = min(h_img, y2 + 10)
            
            left_candidates = [ob for ob in ocr_boxes if ob['cx'] >= lx1 and ob['cx'] <= lx2 and ob['cy'] >= ly1 and ob['cy'] <= ly2]
            
            if left_candidates:
                left_candidates.sort(key=lambda o: o['cy'])
                for lc in left_candidates:
                    text = lc['text'].strip()
                    if text and 'follow' not in text.lower():
                        if re.match(r'^[A-Za-z0-9._]{2,50}$', text):
                            username_candidate = text
                            break
                        if username_candidate is None:
                            username_candidate = text
                if username_candidate:
                    break

        # Final username cleanup
        if username_candidate:
            extracted['Username'] = username_candidate.strip()
        else:
            extracted['Username'] = "N/A"

        # --- HYBRID METRIC EXTRACTION ---
        icon_to_field = {
            'view_icon': 'Views',
            'like_icon': 'Likes',
            'comment_icon': 'Comments',
            'repost_icon': 'Reposts',
            'share_icon': 'Shares'
        }
        
        for icon_name in icon_to_field:
            for det in det_by_class.get(icon_name, []):
                field = icon_to_field[icon_name]
                raw_text = ""
                num = None

                if icon_name in ['like_icon', 'view_icon']:
                    # --- METHOD A: STRICT CROP + OCR (For Bottom Panel) ---
                    raw_result = extract_bottom_panel_metrics_via_crop(img_pil, det, (h_img, w_img), reader)
                    
                    if raw_result:
                        num = parse_number_candidate(raw_result)
                        raw_text = raw_result
                            
                elif icon_name in ['comment_icon', 'repost_icon', 'share_icon']:
                    # --- METHOD B: PROXIMITY SEARCH (For Sidebar) ---
                    cands = find_ocr_candidates_below_sidebar(det['box'], ocr_boxes, 
                                                              max_vertical_gap=SIDEBAR_SEARCH_PARAMS['MAX_VERTICAL_GAP'],
                                                              max_horizontal_tol_ratio=SIDEBAR_SEARCH_PARAMS['HORIZONTAL_TOL_RATIO'],
                                                              vertical_align_tol=SIDEBAR_SEARCH_PARAMS['VERTICAL_ALIGN_TOL'])
                    
                    if cands:
                        num, raw_text = choose_best_number(cands)
                
                # 5. Store the best result found (prioritizing larger/parsed numbers if multiple detections for one icon type)
                current_val = extracted.get(field)
                new_val = num if num is not None else raw_text

                if new_val:
                    if num is not None:
                        # Prioritize parsed numbers
                        if current_val is None or (current_val and int(current_val) < num):
                            extracted[field] = str(num)
                    elif current_val is None:
                        # Fallback to raw text if no number yet
                        extracted[field] = raw_text
        
        # Prepare row (Drive Link, Username, Views, Likes, Comments, Reposts, Shares)
        row = [
            web_link,
            extracted.get('Username', ""),
            extracted.get('Views', ""),
            extracted.get('Likes', ""),
            extracted.get('Comments', ""),
            extracted.get('Reposts', ""),
            extracted.get('Shares', "")
        ]
        
        print(f"🧾 Uploading data for {meta['name']}: {row[1:]}")
        try:
            sheet.append_row(row, value_input_option="USER_ENTERED")
            print("✅ Data successfully uploaded to Google Sheet.")
        except Exception as e:
            print(f"❌ Sheet upload failed for {meta['name']}: {e}")

        # --- DEBUG LOGGING ---
        if SAVE_DEBUG_DATA:
            debug_file = os.path.join(DEBUG_OUTPUT_DIR, f"{meta['name']}.txt")
            with open(debug_file, 'w') as f:
                f.write(f"--- YOLO DETECTIONS ---\n")
                f.write(str(detections) + "\n\n")
                f.write(f"--- FULL OCR BOXES ---\n")
                f.write(str(ocr_boxes) + "\n\n")
                f.write(f"--- FINAL EXTRACTED DATA ---\n")
                f.write(str(extracted) + "\n")
            print(f"💾 Debug data saved to {debug_file}")

        # Optionally delete processed Drive file
        if DELETE_AFTER_UPLOAD:
            try:
                drive_svc.files().delete(fileId=meta['id']).execute()
            except Exception as e:
                print(f"Failed to delete Drive file: {e}")

        # cleanup local file
        try:
            os.remove(img_path)
        except Exception:
            pass

    # cleanup temp dir
    try:
        if os.path.isdir(TEMP_DIR) and not os.listdir(TEMP_DIR):
            shutil.rmtree(TEMP_DIR)
    except Exception:
        pass

# ---------------- run ----------------
if __name__ == "__main__":
    start = time.time()
    try:
        drive_svc, sheet, creds = init_google_services()
    except Exception as e:
        print(f"CRITICAL ERROR: Failed to initialize Google services. Check {SERVICE_ACCOUNT_FILE} and network connection.")
        print(f"Details: {e}")
        raise SystemExit(1)
        
    try:
        process_once(drive_svc, sheet)
    except Exception as ex:
        print(f"Fatal processing error: {ex}")
    print("Done in %.1f sec" % (time.time() - start))
