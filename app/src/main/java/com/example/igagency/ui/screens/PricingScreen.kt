package com.example.igagency.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.igagency.viewmodel.MainViewModel
import com.example.igagency.ui.theme.SciFiPrimary
import com.example.igagency.ui.theme.SciFiSecondary

data class PricingPlan(
    val name: String,
    val price: String,
    val credits: Int,
    val isPopular: Boolean = false
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PricingScreen(viewModel: MainViewModel) {
    val plans = listOf(
        PricingPlan("Starter", "₹1,499/mo", 3000),
        PricingPlan("Creator", "₹3,999/mo", 10000, isPopular = true),
        PricingPlan("Pro", "₹5,999/mo", 20000),
        PricingPlan("Agency", "₹13,999/mo", 50000)
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Buy Credits", fontWeight = FontWeight.Bold, color = SciFiPrimary) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = SciFiPrimary
                )
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "Automate Agency Reporting",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
                color = Color.White,
                modifier = Modifier.padding(bottom = 8.dp)
            )
            Text(
                text = "Stop wasting hours on manual reports. Built exclusively for Social Media, Growth, and UGC Agencies.\n\n1 Image = 1 Credit.",
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(bottom = 24.dp)
            )

            plans.forEach { plan ->
                PricingCard(plan = plan, onBuy = { viewModel.addCredits(plan.credits) })
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}

@Composable
fun PricingCard(plan: PricingPlan, onBuy: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        border = if (plan.isPopular) BorderStroke(2.dp, SciFiPrimary) else BorderStroke(1.dp, SciFiPrimary.copy(alpha = 0.3f)),
        colors = CardDefaults.cardColors(
            containerColor = if (plan.isPopular) MaterialTheme.colorScheme.surfaceVariant else MaterialTheme.colorScheme.surface
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = if (plan.isPopular) 8.dp else 2.dp)
    ) {
        Column(
            modifier = Modifier.padding(24.dp)
        ) {
            if (plan.isPopular) {
                Surface(
                    color = SciFiPrimary,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.padding(bottom = 12.dp)
                ) {
                    Text(
                        text = "MOST POPULAR",
                        color = Color.Black,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = plan.name,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Text(
                    text = plan.price,
                    fontSize = 24.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = SciFiPrimary
                )
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SciFiPrimary, modifier = Modifier.size(20.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("${String.format("%,d", plan.credits)} Credits", fontWeight = FontWeight.Medium, color = Color.White)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SciFiPrimary, modifier = Modifier.size(20.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("API Access Included", fontWeight = FontWeight.Medium, color = Color.White)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SciFiPrimary, modifier = Modifier.size(20.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Priority Support", fontWeight = FontWeight.Medium, color = Color.White)
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Button(
                onClick = onBuy,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (plan.isPopular) SciFiPrimary else SciFiSecondary,
                    contentColor = Color.Black
                )
            ) {
                Text("Buy ${plan.name}", fontWeight = FontWeight.Bold)
            }
        }
    }
}
