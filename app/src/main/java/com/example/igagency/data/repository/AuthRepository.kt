package com.example.igagency.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.tasks.await

class AuthRepository {
    private val db = FirebaseFirestore.getInstance()

    suspend fun verifyAccessCode(accessCode: String): String? {
        if (accessCode.isBlank()) return null
        
        return try {
            val doc = db.collection("access_codes").document(accessCode).get().await()
            if (doc.exists()) {
                doc.getString("role") ?: "user"
            } else {
                null
            }
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }
}
