package et.bulbula.directory

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SearchTest {
    @Test fun sameSoundSpellings() = assertTrue(Search.matches("Enku Pharmacy", "farmacy"))
    @Test fun oneTypo() = assertTrue(Search.matches("Tukiya Coffee", "cofee"))
    @Test fun synonymsAcrossLanguages() = assertTrue(Search.matches("ፋርማሲ ቤት", "pharmacy"))
    @Test fun dishFindsRestaurant() = assertTrue(Search.matches("Abebe Restaurant Cafés & restaurants", "injera"))
    @Test fun apostrophes() = assertTrue(Search.matches("Kaldi's Coffee", "kaldis"))
    @Test fun amharicSameSound() = assertTrue(Search.matches("መድኃኒት ቤት", "መድሐኒት"))
    @Test fun unrelatedDoesNotMatch() = assertFalse(Search.matches("Kal Books", "injera"))
    @Test fun shortWordsAreExact() = assertFalse(Search.matches("Kal Books", "kat"))
}
