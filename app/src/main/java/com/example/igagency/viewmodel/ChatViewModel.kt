package com.example.igagency.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.igagency.data.model.Message
import com.example.igagency.data.repository.ChatRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class ChatViewModel : ViewModel() {
    private val repository = ChatRepository()

    private val _messages = MutableStateFlow<List<Message>>(emptyList())
    val messages: StateFlow<List<Message>> = _messages.asStateFlow()

    private val _conversations = MutableStateFlow<List<String>>(emptyList())
    val conversations: StateFlow<List<String>> = _conversations.asStateFlow()

    private var currentJob: kotlinx.coroutines.Job? = null
    private var adminConversationsJob: kotlinx.coroutines.Job? = null

    fun loadMessages(accessCode: String) {
        currentJob?.cancel()
        currentJob = viewModelScope.launch {
            repository.getMessages(accessCode).collect {
                _messages.value = it
            }
        }
    }

    fun loadAllConversations() {
        adminConversationsJob?.cancel()
        adminConversationsJob = viewModelScope.launch {
            repository.getAllConversations().collect {
                _conversations.value = it
            }
        }
    }

    fun sendMessage(accessCode: String, text: String, sender: String) {
        viewModelScope.launch {
            repository.sendMessage(accessCode, text, sender)
        }
    }
}
