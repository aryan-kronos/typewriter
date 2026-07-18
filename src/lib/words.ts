// Top 200 most common English words
export const english200 = [
  "the","of","and","to","in","is","you","that","it","he","was","for","on","are","as",
  "with","his","they","at","be","this","have","from","or","one","had","by","but","not",
  "what","all","were","we","when","your","can","said","there","each","which","she","do",
  "how","their","if","will","up","other","about","out","many","then","them","these","so",
  "some","her","would","make","like","him","into","time","has","look","two","more","go",
  "see","no","way","could","my","than","been","call","first","who","its","now","find",
  "long","down","day","did","get","come","made","after","back","only","me","our","under",
  "know","last","most","us","great","old","year","off","new","just","much","also","good",
  "should","give","use","work","very","still","own","may","take","say","does","set","try",
  "tell","think","keep","need","want","able","put","mean","too","any","right","help","line",
  "turn","hand","high","place","home","read","same","name","end","must","big","even","such",
  "here","why","ask","men","went","kind","play","small","number","show","every","head","still",
  "between","run","over","move","live","might","part","point","life","city","school","world",
  "house","change","well","before","three","state","never","near","start","seem","together",
  "next","white","children","begin","got","walk","follow","around","stop","few","idea","body",
  "watch","letter","side","just","close","something","open","night","learn","hard","real",
  "left","best","door","sure","girl","boy","car","food","land","plant","water","light"
];

// Top 1000 most common English words
export const english1k = [
  ...english200,
  "people","face","stand","group","problem","point","fact","talk","study","power","human",
  "answer","grow","leave","air","system","question","form","plan","build","young","case",
  "woman","bring","life","different","early","often","until","large","million","always",
  "room","country","area","money","story","young","example","while","student","group",
  "stay","result","force","enough","thing","family","another","both","become","interest",
  "love","between","important","those","person","mind","hold","second","order","write",
  "level","allow","war","remember","often","until","carry","happen","woman","reach","local",
  "program","suggest","class","control","raise","care","perhaps","store","believe","free",
  "already","education","cut","cover","lead","voice","appear","sit","decide","return",
  "effort","market","possible","create","table","teach","produce","view","strong","hour",
  "eye","drive","continue","choose","office","note","ago","page","among","develop","week",
  "understand","field","general","along","report","action","issue","accept","deal","common",
  "reason","step","ground","clear","least","south","expect","center","window","serve",
  "practice","material","pass","price","support","within","trade","cost","product","move",
  "require","north","public","service","standard","describe","ready","policy","usually",
  "foot","figure","music","color","special","image","enjoy","lay","test","type","game",
  "fish","range","listen","board","less","perhaps","picture","animal","mother","father",
  "brother","sister","rather","season","behind","send","pull","cold","friend","street",
  "tree","front","offer","dog","paper","single","fall","whole","past","minute","moment",
  "break","certain","dark","spring","summer","simple","natural","member","glass","energy",
  "hot","include","inside","record","south","art","morning","across","beautiful","bed",
  "buy","catch","cup","month","fire","bit","river","draw","itself","fly","wind","sea",
  "floor","half","boat","drink","husband","wife","language","machine","drop","million",
  "wall","blue","true","difficult","horse","bank","ball","surprise","star","middle",
  "touch","oil","sort","sign","rock","green","safe","century","space","age","base",
  "dream","captain","ring","village","fast","film","chance","finger","rock","iron","seven",
  "eight","nine","surface","edge","modern","save","earth","possible","garden","exercise",
  "corner","pair","yellow","above","activity","consider","deep","key","stone","speed",
  "weight","lake","distance","foreign","trouble","check","cross","count","character","rule",
  "shape","press","mark","finish","science","position","travel","heart","act","share",
  "match","chair","shoulder","collect","train","increase","crowd","popular","thank","jump",
  "dress","raise","brain","push","complete","notice","square","enter","imagine","happen",
  "animal","weather","wave","blood","copy","sleep","peace","thick","explain","shop","wide",
  "fresh","nice","sweet","tall","block","pain","winter","brother","silver","quiet","soft",
  "dress","bottom","rise","heavy","clean","pick","wonder","engine","fix","stick","seat",
  "spread","hole","smoke","meet","stone","tiny","bridge","danger","track","settle","feed",
  "roll","farm","gold","wild","circle","join","taste","smell","tool","snow","memory",
  "strange","gather","cloud","gift","cool","shut","suit","crash","fight","born","reach",
  "burn","hill","luck","pour","split","trust","limit","prove","fault","throw","path",
  "warn","mile","knock","lock","laugh","mark","sing","cheap","guide","rush","storm","unit",
  "dust","escape","screen","cover","flow","steel","lift","prison","island","plain","mix",
  "mood","wine","camp","sight","spirit","magic","noise","plenty","fear","remove","sand",
  "doubt","wire","pack","flow","bridge","army","sport","silent","skin","actual","mine",
  "relief","reply","grade","vote","heat","search","store","scale","print","supply","crowd",
  "apply","wrap","stock","master","loan","signal","panel","guard","tower","shock","pipe",
  "brand","label","phrase","sweet","aim","pitch","shift","cream","giant","abuse","nerve",
  "strip","root","pride","grand","bone","stuff","threat","frame","slight","prompt","route"
];

export const codeWords = [
  "function","return","const","let","var","if","else","for","while","do","switch","case",
  "break","continue","class","extends","import","export","default","from","new","this",
  "super","typeof","instanceof","try","catch","finally","throw","async","await","yield",
  "static","get","set","null","undefined","true","false","void","delete","in","of",
  "console.log","map","filter","reduce","forEach","push","pop","shift","unshift","splice",
  "slice","concat","join","split","includes","indexOf","find","some","every","sort",
  "reverse","length","toString","parseInt","parseFloat","Math.floor","Math.ceil","JSON",
  "Promise","resolve","reject","then","fetch","response","request","error","data","value",
  "key","index","array","object","string","number","boolean","symbol","interface","type",
  "enum","module","package","implements","private","public","protected","abstract","final",
  "props","state","render","component","element","node","event","handler","callback",
  "middleware","router","controller","model","view","template","config","options","params"
];

export function generateWords(count: number, wordList: string[]): string[] {
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    words.push(wordList[Math.floor(Math.random() * wordList.length)]);
  }
  return words;
}

export function addPunctuation(words: string[]): string[] {
  return words.map((word, i) => {
    let w = word;
    // Capitalize first word and words after periods
    if (i === 0 || (i > 0 && words[i - 1].endsWith('.'))) {
      w = w.charAt(0).toUpperCase() + w.slice(1);
    }
    // Random punctuation
    const rand = Math.random();
    if (rand < 0.05 && i < words.length - 1) {
      w = w + '.';
    } else if (rand < 0.08) {
      w = w + ',';
    } else if (rand < 0.09 && i < words.length - 1) {
      w = w + '?';
    } else if (rand < 0.095 && i < words.length - 1) {
      w = w + '!';
    } else if (rand < 0.1) {
      w = w + ';';
    }
    return w;
  });
}

export function addNumbers(words: string[]): string[] {
  return words.map(word => {
    if (Math.random() < 0.08) {
      return String(Math.floor(Math.random() * 1000));
    }
    return word;
  });
}

export const quotes = [
  { text: "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle.", author: "Steve Jobs" },
  { text: "In the middle of every difficulty lies opportunity. Life is like riding a bicycle. To keep your balance, you must keep moving.", author: "Albert Einstein" },
  { text: "It is not the strongest of the species that survives, nor the most intelligent, but the one most responsive to change.", author: "Charles Darwin" },
  { text: "The future belongs to those who believe in the beauty of their dreams. No one can make you feel inferior without your consent.", author: "Eleanor Roosevelt" },
  { text: "Two things are infinite: the universe and human stupidity; and I'm not sure about the universe.", author: "Albert Einstein" },
  { text: "Be yourself; everyone else is already taken. To live is the rarest thing in the world. Most people exist, that is all.", author: "Oscar Wilde" },
  { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
  { text: "Life is what happens when you're busy making other plans. Imagine all the people living life in peace.", author: "John Lennon" },
  { text: "The way to get started is to quit talking and begin doing. All our dreams can come true if we have the courage to pursue them.", author: "Walt Disney" },
  { text: "Your time is limited, so don't waste it living someone else's life. Don't be trapped by dogma which is living with the results of other people's thinking.", author: "Steve Jobs" },
  { text: "If you look at what you have in life, you'll always have more. If you look at what you don't have in life, you'll never have enough.", author: "Oprah Winfrey" },
  { text: "The mind is everything. What you think you become. Peace comes from within. Do not seek it without.", author: "Buddha" },
  { text: "Strive not to be a success, but rather to be of value. Imagination is more important than knowledge.", author: "Albert Einstein" },
  { text: "I have learned over the years that when one's mind is made up, this diminishes fear. Knowing what must be done does away with fear.", author: "Rosa Parks" },
  { text: "It does not matter how slowly you go as long as you do not stop. Everything has beauty, but not everyone sees it.", author: "Confucius" },
  { text: "Everything you've ever wanted is on the other side of fear. Go confidently in the direction of your dreams.", author: "George Addair" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts. We make a living by what we get, but we make a life by what we give.", author: "Winston Churchill" },
  { text: "Believe you can and you're halfway there. Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "The only impossible journey is the one you never begin. Life shrinks or expands in proportion to one's courage.", author: "Tony Robbins" },
  { text: "Act as if what you do makes a difference. It does. The art of being wise is knowing what to overlook.", author: "William James" },
];
