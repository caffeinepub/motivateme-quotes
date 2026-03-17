import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";

actor {
  module Quote {
    public type Category = {
      #mindset;
      #success;
      #love;
      #strength;
      #life;
      #happiness;
    };

    public type LanguagePref = {
      #hindi;
      #english;
      #both;
    };

    public type Quote = {
      id : Nat;
      hindiText : Text;
      englishText : Text;
      category : Category;
      likes : Nat;
      createdAt : Time.Time;
    };

    public func compare(quote1 : Quote, quote2 : Quote) : Order.Order {
      Int.compare(quote2.likes, quote1.likes);
    };
  };

  var nextId = 1;
  let quotes = Map.empty<Nat, Quote.Quote>();

  public shared ({ caller }) func addQuote(hindiText : Text, englishText : Text, category : Quote.Category) : async Nat {
    let id = nextId;
    nextId += 1;

    let quote : Quote.Quote = {
      id;
      hindiText;
      englishText;
      category;
      likes = 0;
      createdAt = Time.now();
    };

    quotes.add(id, quote);
    id;
  };

  public query ({ caller }) func getQuotes(categoryFilter : ?Quote.Category, languagePref : Quote.LanguagePref) : async [Quote.Quote] {
    let filtered = quotes.values().toArray().filter(func(q) { matchesCategory(q, categoryFilter) });
    filtered.map(func(q) { getQuoteByLanguage(q, languagePref) });
  };

  func matchesCategory(quote : Quote.Quote, categoryFilter : ?Quote.Category) : Bool {
    switch (categoryFilter) {
      case (null) { true };
      case (?cat) { quote.category == cat };
    };
  };

  func getQuoteByLanguage(quote : Quote.Quote, langPref : Quote.LanguagePref) : Quote.Quote {
    switch (langPref) {
      case (#hindi) {
        { quote with englishText = "" };
      };
      case (#english) {
        { quote with hindiText = "" };
      };
      case (#both) { quote };
    };
  };

  public shared ({ caller }) func likeQuote(quoteId : Nat) : async () {
    let quote = getQuote(quoteId);
    quotes.add(quoteId, { quote with likes = quote.likes + 1 });
  };

  func getQuote(id : Nat) : Quote.Quote {
    switch (quotes.get(id)) {
      case (null) { Runtime.trap("Quote not found") };
      case (?q) { q };
    };
  };

  public query ({ caller }) func getQuoteOfTheDay() : async Quote.Quote {
    let allQuotes = quotes.values().toArray();
    if (allQuotes.size() == 0) { Runtime.trap("No quotes available") };

    let dayIndex = (Time.now() / 86_400_000_000_000) % allQuotes.size();
    allQuotes[Int.abs(dayIndex)];
  };

  public query ({ caller }) func getTopQuotes(limit : Nat) : async [Quote.Quote] {
    let sorted = quotes.values().toArray().sort();
    if (limit >= sorted.size()) { return sorted };
    Array.tabulate(limit, func(i) { sorted[i] });
  };

  public shared ({ caller }) func seedQuotes() : async () {
    ignore await addQuote("सपने वो नहीं जो हम सोते वक्त देखते हैं, सपने वो हैं जो हमें सोने नहीं देते।", "Dreams are not what you see in sleep, dreams are those that don't let you sleep.", #mindset);
    ignore await addQuote("सफलता की कुंजी है, लगातार प्रयास करना।", "The key to success is constant effort.", #success);
    ignore await addQuote("प्रेम से बढ़कर कोई शक्ति नहीं।", "There's no greater power than love.", #love);
    ignore await addQuote("मजबूती दर्द से नहीं, बल्कि उसको सहने की हिम्मत से आती है।", "Strength comes not from pain, but from the courage to endure it.", #strength);
    ignore await addQuote("जिंदगी जीने के दो ही तरीके हैं - सोचो मत, करो।", "There are only two ways to live life - don't think, just do.", #life);
    ignore await addQuote("खुश रहने की कोई वजह नहीं चाहिए, यह तो एक स्वभाव है।", "You don't need a reason to be happy, it's a choice.", #happiness);
    ignore await addQuote("अपने डर के पास जाओ, वही रास्ता तुम्हारी सफलता का है।", "Go towards your fears, that's the path to your success.", #success);
    ignore await addQuote("प्रेम बांटने से बढ़ता है।", "Love grows when you share it.", #love);
    ignore await addQuote("कड़ी मेहनत का कोई विकल्प नहीं।", "There's no substitute for hard work.", #mindset);
    ignore await addQuote("समय के साथ सब बदल जाता है, अपने प्रयास कभी मत बदलो।", "Everything changes with time, never change your efforts.", #strength);
    ignore await addQuote("जो है उसी में खुश रहना सीखो।", "Learn to be happy with what you have.", #happiness);
    ignore await addQuote("हार मानना केवल एक विकल्प है, असफलता नहीं।", "Giving up is only an option, not a failure.", #mindset);
    ignore await addQuote("प्रेम से ही जीवन को रंगीन बनाया जा सकता है।", "Only love can fill life with colors.", #love);
    ignore await addQuote("जिंदगी एक संघर्ष है, लेकिन इसे खूबसूरत बनाना भी हमारे हाथ में है।", "Life is a struggle, but making it beautiful is in our hands too.", #life);
    ignore await addQuote("सफलता पाने के लिए पहले खुद को बदलना जरूरी है।", "To achieve success, you must first change yourself.", #success);
    ignore await addQuote("मजबूत वही है जो कभी हार नहीं मानता।", "The strong are those who never give up.", #strength);
    ignore await addQuote("सही समय कभी खुद नहीं आता, उसे बनाना पड़ता है।", "The right time never comes on its own, you have to create it.", #mindset);
    ignore await addQuote("प्यार से बोलने से सभी नाराजगी दूर हो जाती है।", "A kind word spoken with love can clear all misunderstandings.", #love);
    ignore await addQuote("जीवन में सफलता खुश रहने से ही आती है।", "True success in life comes from being happy.", #happiness);
    ignore await addQuote("खुशियाँ हमेशा छोटी-छोटी चीजों में छुपी होती हैं।", "Happiness is always hidden in little things.", #life);
  };
};
