package et.bulbula.directory

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** directory-sample.json is a trimmed copy of the site's /en/directory.json: if the site's shape changes, this fails first. */
class DirectoryTest {
    private val directory = Json { ignoreUnknownKeys = true }
        .decodeFromString<Directory>(javaClass.getResource("/directory-sample.json")!!.readText())

    @Test fun `site json decodes`() {
        assertEquals(3, directory.listings.size)
        assertTrue(directory.services.containsKey("toilet"))
        assertTrue(directory.listings.all { it.mapsUrl.startsWith("https://") })
    }

    @Test fun `the latest release is read when the site publishes one`() {
        assertNull(directory.app) // the sample has none, as the site does until a release is set
        val withRelease = json.decodeFromString<Directory>(
            """{"categories":[],"listings":[],"app":{"android":{"versionCode":2,"versionName":"1.1","url":"https://t.me/x/1"}}}""",
        )
        assertEquals(2, withRelease.app?.android?.versionCode)
        assertEquals("https://t.me/x/1", withRelease.app?.android?.url)
    }

    @Test fun `search matches names, categories and landmarks`() {
        assertEquals("Prodent Speciality Dental Clinic", directory.listings.matching("prodent", null).single().name)
        assertTrue(directory.listings.matching("bulbula mariam", null).any { it.name.startsWith("Prodent") })
        assertTrue(directory.listings.matching("", "clinics").all { it.category.slug == "clinics" })
    }

    @Test fun `areas are read when present and filter the list`() {
        assertTrue(directory.areas.isEmpty()) // the sample predates areas: older feeds still decode
        val two = json.decodeFromString<Directory>(
            """{"categories":[],"areas":[{"slug":"bole-bulbula","name":"Bole Bulbula","count":1},{"slug":"tulu-dimtu","name":"Tulu Dimtu","subCity":"Akaki Kaliti","count":1}],
               "listings":[
                 {"id":1,"slug":"a","name":"Aster Pharmacy","category":{"slug":"pharmacies","name":"Pharmacies"},"area":{"slug":"bole-bulbula","name":"Bole Bulbula"},"mapsUrl":"https://x"},
                 {"id":2,"slug":"b","name":"Enku Pharmacy","category":{"slug":"pharmacies","name":"Pharmacies"},"area":{"slug":"tulu-dimtu","name":"Tulu Dimtu"},"mapsUrl":"https://x"}]}""",
        )
        assertEquals(listOf("bole-bulbula", "tulu-dimtu"), two.areas.map { it.slug })
        assertEquals("Enku Pharmacy", two.listings.matching("", "pharmacies", "tulu-dimtu").single().name)
        assertEquals(2, two.listings.matching("pharmacy", null).size)
        assertEquals("Enku Pharmacy", two.listings.matching("tulu", null).single().name) // the area name is searchable
    }

    @Test fun `phones dial with the country code`() {
        assertEquals("tel:+251956464748", telUri("0956 464 748"))
        assertEquals("tel:+251935017555", telUri("+251 93 501 7555"))
    }
}
