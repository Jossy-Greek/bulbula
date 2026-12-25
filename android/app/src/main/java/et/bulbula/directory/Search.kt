package et.bulbula.directory

import java.text.Normalizer

/**
 * Forgiving search, the same rules as the website's lib/search.ts:
 * - case, punctuation and accents are ignored;
 * - Amharic letters that sound the same are one (ሀ/ሐ/ኀ and ሃ/ሓ/ኃ, ሰ/ሠ, አ/ዐ/ኣ/ዓ, ጸ/ፀ);
 * - apostrophes are dropped ("kaldis" finds "Kaldi's"); "ph" and "f" are one sound ("farmacy");
 * - everyday words are expanded across English and Amharic ("pharmacy" finds ፋርማሲ, "injera" finds restaurants);
 * - one typo is allowed in words of 4–7 letters, two from 8.
 */
object Search {
    // Each Ethiopic consonant has 8 forms in consecutive code points.
    private val sameSound = listOf(0x1210 to 0x1200, 0x1280 to 0x1200, 0x1220 to 0x1230, 0x12d0 to 0x12a0, 0x1340 to 0x1338)

    fun normalize(s: String): String {
        val decomposed = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFKD).replace(Regex("\\p{Mn}+"), "")
        val out = StringBuilder()
        var i = 0
        while (i < decomposed.length) {
            val c = decomposed.codePointAt(i)
            i += Character.charCount(c)
            val row = sameSound.firstOrNull { (from, _) -> c >= from && c < from + 8 }
            var n = if (row != null) row.second + (c - row.first) else c
            // In the ሀ and አ rows the 1st and 4th forms sound the same.
            if ((n in 0x1200 until 0x1208) || (n in 0x12a0 until 0x12a8)) n = (n and 7.inv()) or (if (n % 8 == 3) 0 else n % 8)
            out.appendCodePoint(n)
        }
        return out.toString()
            .replace(Regex("['’`]"), "")
            .replace(Regex("[^\\p{L}\\p{N}]+"), " ")
            .replace("ph", "f")
            .trim()
    }

    private val synonyms = listOf(
        listOf("pharmacy", "pharma", "drug", "medicine", "ፋርማሲ", "መድኃኒት", "መድሃኒት"),
        listOf("cafe", "café", "coffee", "macchiato", "juice", "ካፌ", "ቡና", "ጁስ", "ማኪያቶ"),
        listOf("restaurant", "food", "eat", "burger", "pizza", "injera", "tibs", "kitfo", "shiro", "firfir", "breakfast", "lunch", "dinner", "ምግብ", "ሬስቶራንት", "እንጀራ", "ጥብስ", "ክትፎ", "ሽሮ", "ፍርፍር"),
        listOf("bakery", "bread", "cake", "pastry", "ዳቦ", "ኬክ"),
        listOf("bank", "atm", "microfinance", "ባንክ"),
        listOf("salon", "beauty", "barber", "hair", "nail", "spa", "ሳሎን", "ውበት", "ፀጉር"),
        listOf("clinic", "hospital", "doctor", "medical", "dental", "dentist", "eye", "health", "ክሊኒክ", "ሆስፒታል", "ጤና"),
        listOf("gym", "fitness", "sport", "ጂም", "ስፖርት"),
        listOf("school", "academy", "kindergarten", "kg", "education", "ትምህርት"),
        listOf("supermarket", "shop", "store", "grocery", "market", "mart", "ሱቅ", "ሱፐርማርኬት", "ገበያ"),
        listOf("laundry", "dry", "cleaning", "ላውንድሪ"),
        listOf("car", "wash", "carwash", "garage", "mechanic", "ካርዋሽ", "ጋራዥ"),
        listOf("church", "orthodox", "ቤተ", "ክርስቲያን", "ቤተክርስቲያን"),
        listOf("hotel", "guest", "pension", "lodging", "ሆቴል"),
        listOf("real", "estate", "apartment", "house", "ሪል", "እስቴት"),
        listOf("phone", "mobile", "electronics", "repair", "computer", "ስልክ"),
        listOf("clothes", "clothing", "fashion", "boutique", "ልብስ"),
    )
    private val lookup: Map<String, List<String>> = buildMap {
        for (group in synonyms) {
            val norm = group.map(::normalize)
            for (w in norm) put(w, norm)
        }
    }

    /** Every word of the query must match (as itself or a synonym) somewhere in the text, allowing a typo. */
    fun matches(text: String, query: String): Boolean {
        val hay = normalize(text)
        val words = normalize(query).split(" ").filter { it.isNotEmpty() }
        return words.all { w ->
            if ((lookup[w] ?: listOf(w)).any { hay.contains(it) }) return@all true
            val fix = lookup.entries.firstOrNull { close(w, it.key) }?.value
            if (fix != null && fix.any { hay.contains(it) }) return@all true
            hay.split(" ").any { close(w, it) }
        }
    }

    private fun allowed(len: Int) = if (len < 4) 0 else if (len < 8) 1 else 2

    private fun close(a: String, b: String): Boolean {
        val k = allowed(a.length)
        if (k == 0 || kotlin.math.abs(a.length - b.length) > k) return false
        return distance(a, b) <= k
    }

    /** Edit distance with swaps counted as one edit. */
    private fun distance(a: String, b: String): Int {
        val d = Array(a.length + 1) { IntArray(b.length + 1) }
        for (i in 0..a.length) d[i][0] = i
        for (j in 0..b.length) d[0][j] = j
        for (i in 1..a.length) for (j in 1..b.length) {
            val cost = if (a[i - 1] == b[j - 1]) 0 else 1
            d[i][j] = minOf(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
            if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) d[i][j] = minOf(d[i][j], d[i - 2][j - 2] + 1)
        }
        return d[a.length][b.length]
    }
}
