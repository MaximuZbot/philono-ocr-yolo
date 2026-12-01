package com.example.igagency.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.igagency.viewmodel.NotificationViewModel
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun NotificationScreen(
    notificationViewModel: NotificationViewModel,
    accessCode: String
) {
    val notifications by notificationViewModel.notifications.collectAsState()

    LaunchedEffect(accessCode) {
        if (accessCode.isNotBlank()) {
            notificationViewModel.loadNotifications(accessCode)
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            text = "Notifications",
            style = MaterialTheme.typography.headlineMedium,
            modifier = Modifier.padding(16.dp)
        )
        LazyColumn(modifier = Modifier.fillMaxSize()) {
            items(notifications) { notification ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(text = notification.title, style = MaterialTheme.typography.titleMedium)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(text = notification.body, style = MaterialTheme.typography.bodyMedium)
                        Spacer(modifier = Modifier.height(8.dp))
                        val dateFormat = SimpleDateFormat("MMM dd, HH:mm", Locale.getDefault())
                        Text(
                            text = dateFormat.format(Date(notification.createdAt)),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (!notification.isRead) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Button(onClick = { notificationViewModel.markAsRead(accessCode, notification.id) }) {
                                Text("Mark as Read")
                            }
                        }
                    }
                }
            }
        }
    }
}
