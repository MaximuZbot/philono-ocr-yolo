package com.example.igagency.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val SciFiColorScheme = darkColorScheme(
    primary = SciFiPrimary,
    secondary = SciFiSecondary,
    tertiary = SciFiTertiary,
    background = SciFiBackground,
    surface = SciFiSurface,
    surfaceVariant = SciFiSurfaceVariant,
    onPrimary = SciFiBackground,
    onSecondary = SciFiTextPrimary,
    onTertiary = SciFiBackground,
    onBackground = SciFiTextPrimary,
    onSurface = SciFiTextPrimary,
    onSurfaceVariant = SciFiTextSecondary,
    outline = SciFiBorder
)

@Composable
fun IgAgencyAnalyticsTheme(
    darkTheme: Boolean = true, // Force dark theme for Sci-Fi
    dynamicColor: Boolean = false, // Disable dynamic color to enforce our theme
    content: @Composable () -> Unit
) {
    val colorScheme = SciFiColorScheme
    
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = colorScheme.background.toArgb()
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = false
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
