package com.example.igagency.viewmodel

import android.net.Uri
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class MainViewModel : ViewModel() {
    private val _credits = MutableStateFlow(0)
    val credits: StateFlow<Int> = _credits.asStateFlow()

    private val _selectedImageUri = MutableStateFlow<Uri?>(null)
    val selectedImageUri: StateFlow<Uri?> = _selectedImageUri.asStateFlow()

    private val _isAnalyzing = MutableStateFlow(false)
    val isAnalyzing: StateFlow<Boolean> = _isAnalyzing.asStateFlow()

    private val _analysisResult = MutableStateFlow<String?>(null)
    val analysisResult: StateFlow<String?> = _analysisResult.asStateFlow()

    fun addCredits(amount: Int) {
        _credits.value += amount
    }

    fun setImageUri(uri: Uri?) {
        _selectedImageUri.value = uri
        _analysisResult.value = null
    }

    fun analyzeImage() {
        if (_credits.value > 0 && _selectedImageUri.value != null) {
            _isAnalyzing.value = true
            // Simulate network request
            Thread {
                Thread.sleep(3500) // Longer delay to show off the fake terminal
                _credits.value -= 1
                _analysisResult.value = "Analysis Complete:\n- Engagement Rate: 4.5%\n- Reach: 12,400\n- Saves: 340\n- Shares/Reposts: 120\n\nRecommendation: Post more carousel formats to increase saves."
                _isAnalyzing.value = false
            }.start()
        }
    }
}
