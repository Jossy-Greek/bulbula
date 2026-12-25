package et.bulbula.directory

import android.content.Intent
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri

/** The title, then search and categories (pinned while the places scroll under them). */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalFoundationApi::class)
@Composable
fun DirectoryScreen(
    state: DirectoryState,
    now: Pair<Int, Int>,
    query: String,
    onQuery: (String) -> Unit,
    category: String?,
    onCategory: (String?) -> Unit,
    /** The chosen area (slug), or null for all; the chips show only when there are two or more. */
    area: String? = null,
    onArea: (String?) -> Unit = {},
    listState: LazyListState,
    chipState: LazyListState,
    onRefresh: () -> Unit,
    onOpen: (Place) -> Unit,
    onSettings: (() -> Unit)?,
    /** Places waiting for a signed-in admin; null when nobody is signed in. */
    toReview: Int? = null,
    onReview: () -> Unit = {},
    /** In the tabs: "Search" as the title, no update banner (Home has it), room for the bottom bar. */
    title: String = stringResource(R.string.app_name),
    showUpdate: Boolean = true,
    bottomSpace: androidx.compose.ui.unit.Dp = 24.dp + WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding(),
) {
    val directory = state.directory
    val places = remember(directory, query, category, area) { directory?.listings.orEmpty().matching(query, category, area) }
    val areas = directory?.areas.orEmpty().filter { it.count > 0 }
    // Category chips for the chosen area only.
    val categories = remember(directory, area) {
        directory?.categories.orEmpty().filter { c -> area == null || directory?.listings.orEmpty().any { it.category.slug == c.slug && it.area?.slug == area } }
    }
    // A newer APK than this one, unless closed for this session.
    var updateClosed by rememberSaveable { mutableStateOf(false) }
    val update = directory?.app?.android?.takeIf { showUpdate && it.versionCode > BuildConfig.VERSION_CODE && !updateClosed }
    val context = LocalContext.current
    val colors = MaterialTheme.colorScheme

    // The status bar area stays the page colour, so the pinned header slides under nothing.
    Column(Modifier.fillMaxSize().background(colors.background).statusBarsPadding()) {
        PullToRefreshBox(isRefreshing = state.refreshing && directory != null, onRefresh = onRefresh, modifier = Modifier.fillMaxSize()) {
            LazyColumn(
                state = listState,
                contentPadding = PaddingValues(bottom = bottomSpace),
                modifier = Modifier.fillMaxSize(),
            ) {
                item {
                    Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 8.dp, top = 12.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(title, style = MaterialTheme.typography.headlineLarge, modifier = Modifier.weight(1f))
                        if (toReview != null && toReview > 0) {
                            IconButton(onClick = onReview) {
                                Box {
                                    Icon(painterResource(R.drawable.ic_review), contentDescription = stringResource(R.string.review), tint = colors.primary)
                                    Box(Modifier.align(Alignment.TopEnd).size(8.dp).background(closedColor, CircleShape))
                                }
                            }
                        }
                        if (onSettings != null) {
                            IconButton(onClick = onSettings) {
                                Icon(painterResource(R.drawable.ic_settings), contentDescription = stringResource(R.string.settings), tint = colors.onSurfaceVariant)
                            }
                        }
                        Spacer(Modifier.height(48.dp))
                    }
                }
                if (update != null) {
                    item {
                        UpdateBanner(
                            update,
                            onUpdate = { runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, update.url.toUri())) } },
                            onClose = { updateClosed = true },
                        )
                    }
                }
                stickyHeader {
                    Column(Modifier.fillMaxWidth().background(colors.background).padding(top = 8.dp)) {
                        SearchField(query, onQuery)
                        if (areas.size > 1) Areas(areas, area, onArea)
                        if (directory != null) Categories(categories, category, onCategory, chipState)
                    }
                }
                when {
                    directory == null && state.failed -> item { Offline(onRefresh) }
                    directory == null -> item { Box(Modifier.fillMaxWidth().padding(top = 120.dp), Alignment.Center) { CircularProgressIndicator() } }
                    places.isEmpty() -> item { Muted(stringResource(R.string.none), Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 24.dp)) }
                    else -> itemsIndexed(places, key = { _, p -> p.slug }) { i, place ->
                        PlaceRow(place, showCategory = category == null, areaName = place.area?.name.takeIf { area == null && areas.size > 1 }, now = now, first = i == 0, last = i == places.lastIndex) { onOpen(place) }
                    }
                }
            }
        }
    }
}

/** Name, category, area and landmark, forgiving typos and synonyms ([Search]); a name that starts with the query ranks first. */
fun List<Place>.matching(query: String, category: String?, area: String? = null): List<Place> {
    val q = query.trim()
    val start = Search.normalize(q)
    return filter { p ->
        (category == null || p.category.slug == category) &&
            (area == null || p.area?.slug == area) &&
            (q.isEmpty() || Search.matches(listOfNotNull(p.name, p.category.name, p.area?.name, p.landmark).joinToString(" "), q))
    }.sortedBy { if (q.isNotEmpty() && Search.normalize(it.name).startsWith(start)) 0 else 1 }
}

@Composable
private fun SearchField(query: String, onQuery: (String) -> Unit) {
    val focus = LocalFocusManager.current
    val colors = MaterialTheme.colorScheme
    Row(
        Modifier
            .padding(horizontal = 16.dp)
            .fillMaxWidth()
            .height(48.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(colors.surface)
            .border(1.dp, colors.outlineVariant, RoundedCornerShape(14.dp))
            .padding(start = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(R.drawable.ic_search), contentDescription = null, tint = colors.onSurfaceVariant, modifier = Modifier.size(19.dp))
        Box(Modifier.weight(1f).padding(horizontal = 10.dp)) {
            if (query.isEmpty()) Muted(stringResource(R.string.search))
            BasicTextField(
                value = query,
                onValueChange = onQuery,
                singleLine = true,
                textStyle = MaterialTheme.typography.bodyLarge.copy(color = colors.onSurface),
                cursorBrush = SolidColor(colors.primary),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { focus.clearFocus() }),
                modifier = Modifier.fillMaxWidth(),
            )
        }
        if (query.isNotEmpty()) {
            IconButton(onClick = { onQuery("") }) {
                Icon(painterResource(R.drawable.ic_close), contentDescription = stringResource(R.string.clear), tint = colors.onSurfaceVariant, modifier = Modifier.size(18.dp))
            }
        }
    }
}

@Composable
private fun Categories(categories: List<Category>, selected: String?, onSelect: (String?) -> Unit, state: LazyListState) {
    // Keep the selected chip in view, e.g. after coming back from a place.
    LaunchedEffect(selected, categories) {
        val index = if (selected == null) 0 else categories.indexOfFirst { it.slug == selected } + 1
        val shown = state.layoutInfo.visibleItemsInfo.firstOrNull { it.index == index }
        val fits = shown != null && shown.offset >= 0 && shown.offset + shown.size <= state.layoutInfo.viewportEndOffset
        if (index >= 0 && !fits) state.animateScrollToItem(maxOf(0, index - 1))
    }
    LazyRow(state = state, contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        item { Chip(stringResource(R.string.all), selected == null) { onSelect(null) } }
        items(categories, key = { it.slug }) { c -> Chip(c.name, selected == c.slug) { onSelect(if (selected == c.slug) null else c.slug) } }
    }
}

/** "All areas", then each area; tapping the chosen one again goes back to all. */
@Composable
private fun Areas(areas: List<Area>, selected: String?, onSelect: (String?) -> Unit) {
    LazyRow(contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        item { Chip(stringResource(R.string.all_areas), selected == null) { onSelect(null) } }
        items(areas, key = { it.slug }) { a -> Chip(a.name, selected == a.slug) { onSelect(if (selected == a.slug) null else a.slug) } }
    }
}

@Composable
private fun Chip(label: String, selected: Boolean, onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Text(
        label,
        style = MaterialTheme.typography.labelLarge,
        fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
        color = if (selected) colors.onPrimary else colors.onSurface,
        modifier = Modifier
            .clip(CircleShape)
            .background(if (selected) colors.primary else colors.surface)
            .border(1.dp, if (selected) colors.primary else colors.outlineVariant, CircleShape)
            .clickable(onClick = onClick)
            .padding(horizontal = 15.dp, vertical = 9.dp),
    )
}

/** One place in the list card; [first] and [last] round the card's corners. */
@Composable
private fun PlaceRow(place: Place, showCategory: Boolean, areaName: String? = null, now: Pair<Int, Int>, first: Boolean, last: Boolean, onClick: () -> Unit) {
    val status = openLine(place.hoursSpec, now, short = true)
    val shape = RoundedCornerShape(topStart = if (first) 18.dp else 0.dp, topEnd = if (first) 18.dp else 0.dp, bottomStart = if (last) 18.dp else 0.dp, bottomEnd = if (last) 18.dp else 0.dp)
    Column(Modifier.padding(horizontal = 16.dp).clip(shape).background(MaterialTheme.colorScheme.surface)) {
        Row(Modifier.fillMaxWidth().clickable(onClick = onClick).padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            PlaceThumb(place)
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(place.name, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                // With every area shown, the area follows the category: "Pharmacies · Tulu Dimtu".
                val category = listOfNotNull(place.category.name.takeIf { showCategory }, areaName).joinToString(" · ").ifEmpty { null }
                if (category != null || status != null) {
                    Spacer(Modifier.height(2.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (status != null) {
                            Box(Modifier.size(6.dp).background(status.color, CircleShape))
                            Spacer(Modifier.width(5.dp))
                            Text(status.label, style = MaterialTheme.typography.bodyMedium, color = status.color, fontWeight = FontWeight.Medium, maxLines = 1)
                            if (category != null) Muted(" · ", small = true)
                        }
                        if (category != null) Muted(category, small = true)
                    }
                }
            }
        }
        if (!last) HorizontalDivider(Modifier.padding(start = 68.dp), color = MaterialTheme.colorScheme.outlineVariant)
    }
}

@Composable
private fun Offline(onRetry: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(top = 120.dp, start = 20.dp, end = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Muted(stringResource(R.string.offline))
        Spacer(Modifier.height(14.dp))
        Button(onClick = onRetry) { Text(stringResource(R.string.retry)) }
    }
}

@Composable
fun Muted(text: String, modifier: Modifier = Modifier, small: Boolean = false) =
    Text(
        text,
        style = if (small) MaterialTheme.typography.bodyMedium else MaterialTheme.typography.bodyLarge,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        maxLines = if (small) 1 else Int.MAX_VALUE,
        overflow = TextOverflow.Ellipsis,
        modifier = modifier,
    )

/** "Update available": the APK can't update itself from a store, so the app says when there's a newer one. */
@Composable
internal fun UpdateBanner(release: Release, onUpdate: () -> Unit, onClose: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp).clip(RoundedCornerShape(16.dp)).background(colors.surface).padding(start = 16.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(stringResource(R.string.update_available), style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
        if (release.versionName.isNotBlank()) Muted(" ${release.versionName}")
        Spacer(Modifier.weight(1f))
        TextButton(onClick = onUpdate) { Text(stringResource(R.string.update), fontWeight = FontWeight.SemiBold) }
        IconButton(onClick = onClose) { Icon(painterResource(R.drawable.ic_close), contentDescription = stringResource(R.string.close), tint = colors.onSurfaceVariant, modifier = Modifier.size(18.dp)) }
    }
}

/** Full screen when this copy is older than Site settings → "Oldest version allowed": only Update. */
@Composable
internal fun UpdateRequired(release: Release, onUpdate: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Column(
        Modifier.fillMaxSize().background(colors.background).statusBarsPadding().navigationBarsPadding().padding(28.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Bulbie(size = 120.dp)
        Spacer(Modifier.height(20.dp))
        Text(stringResource(R.string.update_required_title), style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Text(stringResource(R.string.update_required_body), style = MaterialTheme.typography.bodyLarge, color = colors.onSurfaceVariant, textAlign = TextAlign.Center)
        Spacer(Modifier.height(24.dp))
        Button(onClick = onUpdate, modifier = Modifier.fillMaxWidth().height(52.dp)) {
            Text(
                if (release.versionName.isNotBlank()) "${stringResource(R.string.update)} · ${release.versionName}" else stringResource(R.string.update),
                fontWeight = FontWeight.Bold,
            )
        }
    }
}
