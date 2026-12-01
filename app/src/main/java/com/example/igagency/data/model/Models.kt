package com.example.igagency.data.model

data class AccessCode(
    val role: String = "user"
)

data class Message(
    val id: String = "",
    val sender: String = "",
    val text: String = "",
    val createdAt: Long = System.currentTimeMillis()
)

data class Notification(
    val id: String = "",
    val title: String = "",
    val body: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    val isRead: Boolean = false
)
