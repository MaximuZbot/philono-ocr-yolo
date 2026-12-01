package com.example.igagency.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.igagency.data.model.Notification
import com.example.igagency.data.repository.NotificationRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class NotificationViewModel : ViewModel() {
    private val repository = NotificationRepository()

    private val _notifications = MutableStateFlow<List<Notification>>(emptyList())
    val notifications: StateFlow<List<Notification>> = _notifications.asStateFlow()

    private var currentJob: kotlinx.coroutines.Job? = null

    fun loadNotifications(accessCode: String) {
        currentJob?.cancel()
        currentJob = viewModelScope.launch {
            repository.getNotifications(accessCode).collect {
                _notifications.value = it
            }
        }
    }

    fun markAsRead(accessCode: String, notificationId: String) {
        viewModelScope.launch {
            repository.markAsRead(accessCode, notificationId)
        }
    }
}
