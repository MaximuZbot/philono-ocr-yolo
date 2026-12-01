package com.example.igagency.ui.screens

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Email
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.igagency.viewmodel.MainViewModel
import com.example.igagency.viewmodel.AuthViewModel
import com.example.igagency.viewmodel.ChatViewModel
import com.example.igagency.viewmodel.NotificationViewModel
import com.example.igagency.ui.theme.SciFiPrimary

@Composable
fun MainApp(
    viewModel: MainViewModel = viewModel(),
    authViewModel: AuthViewModel = viewModel(),
    chatViewModel: ChatViewModel = viewModel(),
    notificationViewModel: NotificationViewModel = viewModel()
) {
    val navController = rememberNavController()
    val accessCode by authViewModel.accessCode.collectAsState()
    val role by authViewModel.role.collectAsState()

    if (accessCode == null) {
        LoginScreen(authViewModel = authViewModel, onLoginSuccess = {
            navController.navigate("analyze") {
                popUpTo(0)
            }
        })
        return
    }

    Scaffold(
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surfaceVariant,
                contentColor = SciFiPrimary
            ) {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentDestination = navBackStackEntry?.destination

                NavigationBarItem(
                    icon = { Icon(Icons.Filled.Home, contentDescription = "Analyze") },
                    label = { Text("Analyze") },
                    selected = currentDestination?.hierarchy?.any { it.route == "analyze" } == true,
                    onClick = {
                        navController.navigate("analyze") {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.Black,
                        selectedTextColor = SciFiPrimary,
                        indicatorColor = SciFiPrimary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Filled.ShoppingCart, contentDescription = "Pricing") },
                    label = { Text("Pricing") },
                    selected = currentDestination?.hierarchy?.any { it.route == "pricing" } == true,
                    onClick = {
                        navController.navigate("pricing") {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.Black,
                        selectedTextColor = SciFiPrimary,
                        indicatorColor = SciFiPrimary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Filled.Email, contentDescription = "Chat") },
                    label = { Text("Chat") },
                    selected = currentDestination?.hierarchy?.any { it.route == "chat" || it.route?.startsWith("admin_chat/") == true } == true,
                    onClick = {
                        val route = if (role == "admin") "admin_chat_list" else "chat"
                        navController.navigate(route) {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.Black,
                        selectedTextColor = SciFiPrimary,
                        indicatorColor = SciFiPrimary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Filled.Notifications, contentDescription = "Alerts") },
                    label = { Text("Alerts") },
                    selected = currentDestination?.hierarchy?.any { it.route == "notifications" } == true,
                    onClick = {
                        navController.navigate("notifications") {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.Black,
                        selectedTextColor = SciFiPrimary,
                        indicatorColor = SciFiPrimary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Filled.Person, contentDescription = "Settings") },
                    label = { Text("Settings") },
                    selected = currentDestination?.hierarchy?.any { it.route == "settings" } == true,
                    onClick = {
                        navController.navigate("settings") {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color.Black,
                        selectedTextColor = SciFiPrimary,
                        indicatorColor = SciFiPrimary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "analyze",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("analyze") { AnalyzeScreen(viewModel) }
            composable("pricing") { PricingScreen(viewModel) }
            composable("settings") { SettingsScreen(authViewModel) }
            composable("chat") { 
                ChatScreen(
                    chatViewModel = chatViewModel,
                    accessCode = accessCode!!,
                    role = role ?: "user"
                ) 
            }
            composable("admin_chat_list") {
                AdminChatListScreen(
                    chatViewModel = chatViewModel,
                    onConversationClick = { conversationId ->
                        navController.navigate("admin_chat/$conversationId")
                    }
                )
            }
            composable("admin_chat/{conversationId}") { backStackEntry ->
                val conversationId = backStackEntry.arguments?.getString("conversationId")
                ChatScreen(
                    chatViewModel = chatViewModel,
                    accessCode = accessCode!!,
                    role = role ?: "admin",
                    targetConversationId = conversationId
                )
            }
            composable("notifications") { 
                NotificationScreen(
                    notificationViewModel = notificationViewModel,
                    accessCode = accessCode!!
                ) 
            }
        }
    }
}
