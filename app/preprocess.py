import re
import nltk
from pathlib import Path
# nltk.download('punkt')
# nltk.download('stopwords')

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import word_tokenize

ROOT_DIR = Path(__file__).resolve().parent.parent
nltk.data.path.append(str(ROOT_DIR / "nltk_data"))

ps = PorterStemmer()
stop_words = set(stopwords.words('english'))

def transform_text(text):

    text = text.lower()

    text = re.sub(r'[^a-zA-Z0-9 ]', '', text)

    tokens = word_tokenize(text)

    words = []

    for word in tokens:
        if word not in stop_words:
            words.append(ps.stem(word))

    return " ".join(words)
