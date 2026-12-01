package com.example.igagency.data.repository

import com.example.igagency.data.model.Notification
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class NotificationRepository {
    private val db = FirebaseFirestore.getInstance()

    fun getNotifications(accessCode: String): Flow<List<Notification>> = callbackFlow {
        if (accessCode.isBlank()) {
            // Free-tier users: handled locally, returning empty list for now
            trySend(emptyList())
            close()
            return@callbackFlow
        }

        val listener = db.collection("notifications")
            .document(accessCode)
            .collection("items")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                
                if (snapshot != null) {
                    val notifications = snapshot.documents.mapNotNull { doc ->
                        val title = doc.getString("title") ?: ""
                        val body = doc.getString("body") ?: ""
                        val createdAt = doc.getLong("createdAt") ?: System.currentTimeMillis()
                        val isRead = doc.getBoolean("isRead") ?: false
                        Notification(id = doc.id, title = title, body = body, createdAt = createdAt, isRead = isRead)
                    }
                    trySend(notifications)
                }
            }
            
        awaitClose { listener.remove() }
    }

    suspend fun markAsRead(accessCode: String, notificationId: String) {
        if (accessCode.isBlank()) return
        db.collection("notifications")
            .document(accessCode)
            .collection("items")
            .document(notificationId)
            .update("isRead", true)
            .await()
    }
}
