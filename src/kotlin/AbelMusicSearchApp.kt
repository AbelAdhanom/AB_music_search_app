package com.abel.musicsearch

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.rememberAsyncImagePainter
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/**
 * Abel Music Search Application - Native Kotlin & Jetpack Compose Implementation
 */

data class MusicTrack(
    val id: String,
    val title: String,
    val channelTitle: String,
    val thumbnailUrl: String,
    val duration: String = "3:45",
    val viewCount: String = "1.2M views",
    val isFavorite: Boolean = false
)

class AbelMusicSearchActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AbelMusicSearchTheme {
                AbelMusicSearchApp()
            }
        }
    }
}

@Composable
fun AbelMusicSearchTheme(content: @Composable () -> Unit) {
    val darkColorScheme = darkColorScheme(
        primary = Color(0xFF6C63FF),
        secondary = Color(0xFF8B84FF),
        background = Color(0xFF0B0C10),
        surface = Color(0xFF15171E),
        onPrimary = Color.White,
        onBackground = Color(0xFFF8FAFC),
        onSurface = Color(0xFFF8FAFC)
    )

    MaterialTheme(
        colorScheme = darkColorScheme,
        content = content
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AbelMusicSearchApp() {
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }
    var selectedTab by remember { mutableIntStateOf(0) }
    var currentPlayingTrack by remember { mutableStateOf<MusicTrack?>(null) }
    var isPlaying by remember { mutableStateOf(false) }

    val categories = listOf("All", "Trending", "Pop", "Hip-Hop", "R&B", "Rock", "Afrobeats", "Chill")

    val sampleTracks = remember {
        listOf(
            MusicTrack("1", "Blinding Lights - Official Video", "The Weeknd", "https://img.youtube.com/vi/4NRXx6U8ABQ/hqdefault.jpg", "3:22", "850M views"),
            MusicTrack("2", "Starboy ft. Daft Punk", "The Weeknd", "https://img.youtube.com/vi/34Na4j8AVgA/hqdefault.jpg", "3:50", "2.1B views"),
            MusicTrack("3", "Save Your Tears", "The Weeknd", "https://img.youtube.com/vi/XXYlFuWEuKI/hqdefault.jpg", "3:35", "1.1B views"),
            MusicTrack("4", "As It Was", "Harry Styles", "https://img.youtube.com/vi/H5v3kku4y6Q/hqdefault.jpg", "2:47", "700M views"),
            MusicTrack("5", "Levitating ft. DaBaby", "Dua Lipa", "https://img.youtube.com/vi/TUVcZfQe-Kw/hqdefault.jpg", "3:23", "800M views")
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(36.dp),
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.primary
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.MusicNote, contentDescription = null, tint = Color.White)
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text("ABEL", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Color.White)
                            Text("Music Search", fontSize = 11.sp, color = Color.Gray)
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        },
        bottomBar = {
            Column {
                // Persistent Player Bar if track is selected
                currentPlayingTrack?.let { track ->
                    PlayerBottomBar(
                        track = track,
                        isPlaying = isPlaying,
                        onPlayPauseToggle = { isPlaying = !isPlaying }
                    )
                }

                // Navigation Bar
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    NavigationBarItem(
                        selected = selectedTab == 0,
                        onClick = { selectedTab = 0 },
                        icon = { Icon(Icons.Default.Search, contentDescription = "Search") },
                        label = { Text("Search") }
                    )
                    NavigationBarItem(
                        selected = selectedTab == 1,
                        onClick = { selectedTab = 1 },
                        icon = { Icon(Icons.Default.Favorite, contentDescription = "Favorites") },
                        label = { Text("Favorites") }
                    )
                }
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 16.dp)
        ) {
            if (selectedTab == 0) {
                // Search View
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search songs, artists, albums...") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Default.Close, contentDescription = "Clear")
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 12.dp),
                    shape = RoundedCornerShape(16.dp),
                    singleLine = true
                )

                // Category Chips
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.padding(bottom = 16.dp)
                ) {
                    items(categories) { category ->
                        FilterChip(
                            selected = selectedCategory == category,
                            onClick = { selectedCategory = category },
                            label = { Text(category) }
                        )
                    }
                }

                // Results
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(sampleTracks) { track ->
                        TrackRowItem(
                            track = track,
                            isPlaying = currentPlayingTrack?.id == track.id && isPlaying,
                            onTrackClick = {
                                currentPlayingTrack = track
                                isPlaying = true
                            }
                        )
                    }
                }
            } else {
                // Favorites View
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Favorites Screen - Saved tracks appear here.", color = Color.Gray)
                }
            }
        }
    }
}

@Composable
fun TrackRowItem(
    track: MusicTrack,
    isPlaying: Boolean,
    onTrackClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onTrackClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Row(
            modifier = Modifier
                .padding(10.dp)
                .fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(64.dp, 48.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color.DarkGray)
            ) {
                Image(
                    painter = rememberAsyncImagePainter(track.thumbnailUrl),
                    contentDescription = track.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = track.title,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = if (isPlaying) MaterialTheme.colorScheme.primary else Color.White,
                    maxLines = 1
                )
                Text(
                    text = track.channelTitle,
                    fontSize = 12.sp,
                    color = Color.Gray,
                    maxLines = 1
                )
            }

            IconButton(onClick = { }) {
                Icon(Icons.Default.FavoriteBorder, contentDescription = "Favorite", tint = Color.Gray)
            }
        }
    }
}

@Composable
fun PlayerBottomBar(
    track: MusicTrack,
    isPlaying: Boolean,
    onPlayPauseToggle: () -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 8.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .padding(12.dp)
                .fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(track.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, color = Color.White)
                Text(track.channelTitle, fontSize = 11.sp, color = Color.Gray, maxLines = 1)
            }

            IconButton(
                onClick = onPlayPauseToggle,
                modifier = Modifier
                    .background(MaterialTheme.colorScheme.primary, CircleShape)
                    .size(40.dp)
            ) {
                Icon(
                    imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                    contentDescription = "Play/Pause",
                    tint = Color.White
                )
            }
        }
    }
}
