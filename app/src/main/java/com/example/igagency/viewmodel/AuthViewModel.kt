package com.example.igagency.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.igagency.data.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class AuthViewModel : ViewModel() {
    private val repository = AuthRepository()

    private val _accessCode = MutableStateFlow<String?>(null)
    val accessCode: StateFlow<String?> = _accessCode.asStateFlow()

    private val _role = MutableStateFlow<String?>(null)
    val role: StateFlow<String?> = _role.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    fun login(code: String) {
        viewModelScope.launch {
            val userRole = repository.verifyAccessCode(code)
            if (userRole != null) {
                _accessCode.value = code
                _role.value = userRole
                _error.value = null
            } else {
                _error.value = "Invalid access code"
            }
        }
    }

    fun logout() {
        _accessCode.value = null
        _role.value = null
        _error.value = null
    }
}
