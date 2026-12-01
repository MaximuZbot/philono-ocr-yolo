package com.example.igagency.data.repository

import com.example.igagency.data.model.Message
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class ChatRepository {
    private val db = FirebaseFirestore.getInstance()

    fun getMessages(accessCode: String): Flow<List<Message>> = callbackFlow {
        val listener = db.collection("conversations")
            .document(accessCode)
            .collection("messages")
            .orderBy("createdAt", Query.Direction.ASCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                
                if (snapshot != null) {
                    val messages = snapshot.documents.mapNotNull { doc ->
                        val text = doc.getString("text") ?: ""
                        val sender = doc.getString("sender") ?: ""
                        val createdAt = doc.getLong("createdAt") ?: System.currentTimeMillis()
                        Message(id = doc.id, sender = sender, text = text, createdAt = createdAt)
                    }
                    trySend(messages)
                }
            }
            
        awaitClose { listener.remove() }
    }

    suspend fun sendMessage(accessCode: String, text: String, sender: String) {
        val message = hashMapOf(
            "text" to text,
            "sender" to sender,
            "createdAt" to System.currentTimeMillis()
        )
        
        db.collection("conversations")
            .document(accessCode)
            .collection("messages")
            .add(message)
            .await()
    }

    fun getAllConversations(): Flow<List<String>> = callbackFlow {
        val listener = db.collection("conversations")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                
                if (snapshot != null) {
                    val conversations = snapshot.documents.map { it.id }
                    trySend(conversations)
                }
            }
            
        awaitClose { listener.remove() }
    }
}
