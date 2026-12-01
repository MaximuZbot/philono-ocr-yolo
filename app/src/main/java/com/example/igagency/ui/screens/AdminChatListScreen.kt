package com.example.igagency.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.igagency.viewmodel.ChatViewModel

@Composable
fun AdminChatListScreen(
    chatViewModel: ChatViewModel,
    onConversationClick: (String) -> Unit
) {
    val conversations by chatViewModel.conversations.collectAsState()

    LaunchedEffect(Unit) {
        chatViewModel.loadAllConversations()
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            text = "All Conversations",
            style = MaterialTheme.typography.headlineMedium,
            modifier = Modifier.padding(16.dp)
        )
        LazyColumn(modifier = Modifier.fillMaxSize()) {
            items(conversations) { conversationId ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp)
                        .clickable { onConversationClick(conversationId) }
                ) {
                    Text(
                        text = "User: $conversationId",
                        modifier = Modifier.padding(16.dp),
                        style = MaterialTheme.typography.bodyLarge
                    )
                }
            }
        }
    }
}
