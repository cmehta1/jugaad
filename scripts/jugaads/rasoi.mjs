/**
 * Rasoi — kitchen. The largest category, because it is where the most
 * jugaads actually happen.
 *
 * House rules (same as every batch): real things people do, nothing that
 * risks a fire, a gas leak or food poisoning, and say the failure mode out
 * loud when one only half works.
 */
export const RASOI = [
  // ---- storage and keeping things fresh
  { t: "Dhaniya-pudina ko gili tissue mein lapeto", g: ["dhaniya","pudina","storage","fresh"], d: "Dhone ke baad dhaniya aur pudina ko halki gili tissue ya sooti kapde mein lapet ke dabbe mein rakho. Das din tak tazaa, jabki khuli thaili mein teen din mein gal jaate hain." },
  { t: "हरी सब्ज़ी धोकर मत रखो", g: ["sabzi","storage","fridge","nami"], d: "फ्रिज में रखने से पहले सब्ज़ी मत धोओ — ऊपर बची नमी ही सड़न शुरू करती है। पकाने से ठीक पहले धोओ। धो ही ली है तो अच्छी तरह सुखा कर रखो।" },
  { t: "Tamatar ko dandi upar karke rakho", g: ["tamatar","storage","fresh","sabzi"], d: "Tamatar ko dandi wali taraf upar karke rakho, neeche nahi. Wahi hissa sabse pehle pilpila hota hai aur dabaav usi par padta hai. Fridge se bahar swaad bhi behtar rehta hai." },
  { t: "आटे में तेज़पत्ता डाल दो", g: ["atta","keeda","storage","dabba"], d: "आटे या मैदे के डिब्बे में दो तेज़पत्ते डाल दो। कीड़े नहीं लगते और महक भी नहीं आती। हर दो महीने में पत्ते बदल देना।" },
  { t: "Dal mein hing ki dibbi", g: ["dal","keeda","storage","hing"], d: "Dal ke dabbe mein hing ki chhoti dibbi kхолi rakh do. Uski teekhi mehak se keede door rehte hain. Dal ka swaad nahi badalta." },
  { t: "नमक की डिब्बी में चावल के दाने", g: ["namak","nami","monsoon","storage"], d: "बरसात में नमक गुठली बन जाता है। डिब्बी में आठ-दस साबुत चावल डाल दो — नमी वो खींच लेते हैं और नमक बहता रहता है।" },
  { t: "Ghee ko fridge mein mat rakho", g: ["ghee","storage","kitchen"], d: "Ghee kamre ke taapmaan par mahino theek rehta hai agar chammach hamesha sookha ho. Fridge mein rakhne se woh patthar ho jaata hai aur har baar nikalna mushkil." },
  { t: "अदरक छील कर फ्रीज़र में", g: ["adrak","ginger","storage","freezer"], d: "अदरक छील कर फ्रीज़र में रख दो — जमी हुई अदरक कद्दूकस करना आसान है और महीनों चलती है। पिघलाने की जरूरत नहीं, सीधा घिस लो।" },
  { t: "Nimbu ko paani mein duba ke rakho", g: ["nimbu","lemon","storage","fresh"], d: "Kate hue nimbu bachche hain to paani ke jar mein duba ke fridge mein rakho. Sookhte nahi aur das din chal jaate hain." },
  { t: "ब्रेड के साथ एक डंडी अजवाइन", g: ["bread","fungus","storage","monsoon"], d: "बरसात में ब्रेड पर फफूंद जल्दी आती है। पैकेट फ्रिज में रखो और खाने से पहले तवे पर सेको। हरे धब्बे दिखें तो पूरा पैकेट फेंको — एक स्लाइस काटना काफी नहीं।" },
  { t: "Aloo aur pyaaz alag rakho", g: ["aloo","pyaaz","storage","kharab"], d: "Aloo aur pyaaz ek saath rakhoge to dono jaldi kharab honge — pyaaz ki nami aloo ko ankurit karti hai. Alag tokri, andhera, hawadaar jagah." },
  { t: "कटी सब्ज़ी पर नींबू निचोड़ दो", g: ["sabzi","kaali","oxidation","kitchen"], d: "कटे सेब, आलू या केले पर नींबू की कुछ बूँदें डाल दो — काले नहीं पड़ते। स्वाद पर असर न के बराबर है।" },
  { t: "Paneer ko namak wale paani mein", g: ["paneer","storage","fresh","fridge"], d: "Paneer ko halke namak wale paani mein dubo ke fridge mein rakho, paani roz badlo. Chaar-paanch din tak naram aur taza rehta hai." },
  { t: "मसाला गर्म तवे पर दोबारा जान डालो", g: ["masala","purana","khushbu","cooking"], d: "पुराना धनिया-जीरा पाउडर फीका लगे तो सूखे तवे पर तीस सेकंड भून लो। खुशबू लौट आती है। जलने मत देना, कड़वा हो जाएगा।" },
  { t: "Suji ko bhun ke rakho", g: ["suji","keeda","storage","upma"], d: "Suji kharidte hi halka bhun ke thanda karke dabbe mein bharo. Keede nahi lagte aur upma bhi khila-khila banta hai." },

  // ---- rescuing things that went wrong
  { t: "दाल में पानी ज़्यादा? भुना बेसन", g: ["dal","patli","fix","cooking"], d: "पतली दाल में एक चम्मच भुना बेसन घोल कर डालो और दो मिनट उबालो। गाढ़ी हो जाती है बिना स्वाद बिगाड़े। कच्चा बेसन मत डालना, कच्चापन लगेगा।" },
  { t: "Sabzi mein mirchi zyada ho gayi", g: ["mirchi","teekha","fix","cooking"], d: "Malai, dahi ya nariyal ka doodh daalo — teekhapan tel mein ghulta hai, paani mein nahi, isliye paani daalne se sirf patli hoti hai. Thoda gud bhi santulan banata hai." },
  { t: "जली हुई सब्ज़ी ऊपर से निकाल लो", g: ["jali","sabzi","fix","cooking"], d: "जले बर्तन की सब्ज़ी को हिलाओ मत — ऊपर का हिस्सा चम्मच से दूसरे बर्तन में निकालो, तली छोड़ दो। हिलाने से जला स्वाद पूरी सब्ज़ी में फैल जाता है।" },
  { t: "Roti sakht ho gayi? Gile kapde mein", g: ["roti","sakht","fix","naram"], d: "Thandi sakht roti ko halke gile sooti kapde mein lapet ke tawe par das second dono taraf sekо. Naram ho jaati hai. Microwave bhi chalta hai par woh rabad bana deta hai." },
  { t: "चावल गीला हो गया तो ढक्कन हटा दो", g: ["chawal","gila","fix","cooking"], d: "गीले चावल का ढक्कन हटा कर सबसे धीमी आँच पर पाँच मिनट रखो — भाप निकल जाती है और दाने अलग हो जाते हैं। हिलाओ मत, टूट जाएँगे।" },
  { t: "Kadhi phat gayi to thoda besan", g: ["kadhi","phatna","fix","cooking"], d: "Kadhi phatne lage to aanch band karo, alag katori mein thoda besan paani mein ghol ke dheere-dheere milao. Tez aanch par dahi daalna hi phatne ki asli wajah hai." },
  { t: "मीठा ज़्यादा? नींबू या नमक", g: ["meetha","fix","swaad","cooking"], d: "ज़्यादा मीठी चीज़ में नींबू की कुछ बूँदें या चुटकी भर नमक मिठास को संतुलित कर देता है। थोड़ा-थोड़ा डालो, एक बार ज़्यादा हो गया तो वापसी नहीं।" },
  { t: "Gravy patli hai to aloo ghiso", g: ["gravy","patli","fix","cooking"], d: "Ek ubla aloo ghis ke gravy mein milao — gadhi ho jaati hai aur swaad par asar nahi padta. Maida daalne se gravy chipchipi lagti hai." },
  { t: "दूध फट गया? पनीर बना लो", g: ["doodh","phata","paneer","waste"], d: "फटा दूध फेंको मत — कपड़े में छान कर पनीर बना लो और पानी आटा गूंधने में इस्तेमाल करो। बदबू आ रही हो तभी फेंकना है।" },
  { t: "Halwa mein ghee kam pad gaya", g: ["halwa","ghee","fix","mithai"], d: "Halwa sookha lag raha ho to garam doodh thoda-thoda daal ke chalao, ghee aur mat daalo. Doodh use naram karta hai bina chikna banaye." },

  // ---- cooking technique
  { t: "प्याज़ जल्दी भूनना है तो चुटकी नमक", g: ["pyaaz","bhunna","jaldi","cooking"], d: "प्याज़ भूनते वक्त चुटकी भर नमक डाल दो — पानी जल्दी निकलता है और भूरा होने में आधा वक्त लगता है। चीनी की चुटकी रंग गहरा करती है।" },
  { t: "Tadka hamesha aanch band karke", g: ["tadka","masala","jalna","cooking"], d: "Hing, kadi patta aur sookhi mirchi daalne se pehle aanch band kar do — bachi garmi kaafi hai. Tez aanch par ye teenon paanch second mein jal ke kadwe ho jaate hain." },
  { t: "राजमा में एक चुटकी खाने का सोडा", g: ["rajma","gas","cooking","galna"], d: "भिगोए राजमा में चुटकी भर सोडा डाल कर उबालो — जल्दी गलते हैं और गैस बचती है। ज़्यादा सोडा स्वाद खराब कर देता है, चुटकी ही काफी है।" },
  { t: "Chawal pakane se pehle dho ke bhigao", g: ["chawal","rice","bhigona","cooking"], d: "Chawal teen baar dho ke bees minute bhigao. Daane lambe aur alag-alag pakte hain, aur gas bhi kam lagti hai." },
  { t: "पूरी का आटा सख्त, रोटी का नरम", g: ["puri","roti","atta","cooking"], d: "पूरी का आटा रोटी से सख्त गूंधो, वरना तेल पी जाती है और फूलती नहीं। गूंधने के बाद बीस मिनट ढक कर रखना ज़रूरी है।" },
  { t: "Kadhai garam, phir tel", g: ["kadhai","tel","chipakna","cooking"], d: "Kadhai pehle garam karo, phir tel daalo, phir sabzi. Thandi kadhai mein tel daalne se khana chipakta hai — yeh non-stick par bhi utna hi sach hai." },
  { t: "दही फेंटने से पहले कमरे के तापमान पर", g: ["dahi","phatna","gravy","cooking"], d: "फ्रिज का ठंडा दही गरम ग्रेवी में डालोगे तो फटेगा। बाहर निकाल कर आधा घंटा रखो, अच्छे से फेंटो, और आँच धीमी करके डालो।" },
  { t: "Bhindi kaatne se pehle poori sukhao", g: ["bhindi","chipchipa","cooking","sabzi"], d: "Dhoyi hui bhindi ko kapde se poora sukha ke kaato. Thodi si nami bhi use lesedaar bana deti hai. Nimbu ki do boond bhi madad karti hai." },
  { t: "मटर छीलने के बाद फ्रीज़र में", g: ["matar","peas","storage","freezer"], d: "सीज़न में सस्ते मटर छील कर, दो मिनट उबाल कर, ठंडे पानी में डाल कर, सुखा कर फ्रीज़र में रखो। साल भर हरे रहते हैं।" },
  { t: "Dum lagane ke liye atta nahi, foil", g: ["dum","biryani","foil","cooking"], d: "Dum ke liye atta lagane ki zaroorat nahi — bartan par foil chipka ke dhakkan rakh do. Utni hi bhaap rukti hai aur atta barbaad nahi hota." },

  // ---- utensils and cleaning
  { t: "कुकर की सीटी हफ्ते में एक बार साफ", g: ["cooker","seeti","safai","safety"], d: "सीटी को खोल कर गरम पानी में डालो और छेद में तार डाल कर साफ करो। जमी गंदगी भाप रोकती है — यही फटने की सबसे आम वजह है।" },
  { t: "Non-stick par steel ka chammach kabhi nahi", g: ["non-stick","tawa","kharab","utensil"], d: "Steel ka chammach non-stick ki parat kharch deta hai, aur ek baar khuranch aane par parat uthna shuru ho jaati hai. Lakdi ya silicone hi rakho." },
  { t: "काँच के बर्तन से चाय का दाग", g: ["kaanch","daag","chai","safai"], d: "काँच या चीनी मिट्टी के कप पर चाय का भूरा दाग — बेकिंग सोडा और नींबू का पेस्ट लगा कर दस मिनट छोड़ दो, फिर रगड़ो।" },
  { t: "Chimney ka filter garam paani aur soda", g: ["chimney","filter","chikna","safai"], d: "Chimney ka filter garam paani, baking soda aur thoda detergent mein aadha ghanta dubo do. Chiknai apne aap chhodh deti hai — ragadne ki zaroorat nahi padti." },
  { t: "लकड़ी का चकला धूप में", g: ["chakla","lakdi","safai","fungus"], d: "लकड़ी का चकला धोने के बाद खड़ा करके सुखाओ और महीने में एक बार धूप दिखाओ। गीला रखा चकला फफूंद और बदबू दोनों पकड़ता है।" },
  { t: "Mixer jar se masala ki boo", g: ["mixer","boo","safai","masala"], d: "Masala peesne ke baad jar mein thoda sookha chawal ya namak peeso, phir dho lo. Pichle masale ki boo nikal jaati hai." },
  { t: "तवा काला पड़ गया तो नमक और नींबू", g: ["tawa","kaala","safai","utensil"], d: "गरम तवे पर मोटा नमक छिड़क कर नींबू के टुकड़े से रगड़ो। जमी परत उतर जाती है। लोहे के तवे को धोने के बाद तुरंत सुखाना है, वरना जंग।" },
  { t: "Steel ke bartan ko sirke se chamkao", g: ["steel","chamak","sirka","safai"], d: "Dhundhle steel ke bartan par sirke mein bhiga kapda phero, phir sookhe kapde se pochho. Daag aur paani ke nishan dono jaate hain." },
  { t: "लोहे की कढ़ाई में तेल की परत", g: ["loha","kadhai","jang","utensil"], d: "लोहे की कढ़ाई धो कर, सुखा कर, अंदर तेल की पतली परत लगा दो। जंग नहीं लगती और हर इस्तेमाल के साथ वो और अच्छी होती जाती है।" },
  { t: "Plastic dabbe se haldi ka daag", g: ["plastic","haldi","daag","safai"], d: "Haldi ka peela daag dhoop mein do ghante mein khud ud jaata hai. Ragadne se nahi jaata — soorj ki roshni hi use todti hai." },

  // ---- gas, fuel and time
  { t: "गैस बचाने का सबसे सीधा तरीका — ढक्कन", g: ["gas","bachat","dhakkan","cooking"], d: "ढक्कन लगा कर पकाने से भाप अंदर रहती है और खाना एक तिहाई जल्दी बनता है। साल भर में यही आदत एक सिलेंडर बचा देती है।" },
  { t: "Bartan ki tali gas ki lau se badi ho", g: ["gas","lau","bachat","cooking"], d: "Lau bartan ki tali se bahar nikal rahi hai to woh hissa seedha hawa garam kar raha hai. Chhoti lau, sahi bartan — khana utni hi der mein banta hai." },
  { t: "पहले से काट कर रखो", g: ["tayyari","samay","cooking","routine"], d: "रात को प्याज़, अदरक-लहसुन और सब्ज़ी काट कर डिब्बों में रख दो। सुबह की रसोई आधे समय में निपटती है।" },
  { t: "Ek gas par do kaam", g: ["gas","bachat","samay","cooking"], d: "Cooker ke andar alag katori mein dal aur chawal ek saath pakao. Ek seeti, do cheez, aadha gas." },
  { t: "सिलेंडर में कितनी गैस बची है", g: ["cylinder","gas","gauge","rasoi"], d: "सिलेंडर पर गीला कपड़ा फेरो — जहाँ गैस बची है वो हिस्सा देर तक गीला रहता है और गहरा दिखता है। वही लकीर आपका गेज है।" },

  // ---- chai, nashta, snacks
  { t: "चाय में अदरक आखिर में", g: ["chai","adrak","swaad","drink"], d: "अदरक शुरू में डालोगे तो उबल कर कड़वी हो जाती है। दूध डालने के बाद, आखिरी उबाल पर कूट कर डालो — तीखापन तब आता है।" },
  { t: "Chai patti ubaalo mat", g: ["chai","patti","kadwa","drink"], d: "Patti daalne ke baad do minute se zyada mat ubaalo. Uske baad jo nikalta hai woh swaad nahi, kasailapan hai." },
  { t: "पोहा धो कर छलनी में छोड़ दो", g: ["poha","nashta","cooking","tip"], d: "पोहा धो कर छलनी में दस मिनट छोड़ दो — वो अपनी नमी खुद सोख लेता है। सीधे पकाओगे तो लेई बन जाएगा।" },
  { t: "Idli batter ko garam jagah", g: ["idli","batter","khamir","cooking"], d: "Sardi mein batter nahi uthta. Band oven mein bulb jala ke rakh do, ya thermos jaisi band jagah. Garmi chahiye, hilana nahi." },
  { t: "पकौड़े कुरकुरे चाहिए तो चावल का आटा", g: ["pakoda","kurkura","besan","snack"], d: "बेसन में दो चम्मच चावल का आटा मिला दो — पकौड़े ठंडे होने पर भी कुरकुरे रहते हैं। गरम तेल और एक बार में कम पकौड़े, यही दो नियम हैं।" },
  { t: "Namkeen seele ko tawe par", g: ["namkeen","seela","kurkura","snack"], d: "Seela namkeen sookhe tawe par dheemi aanch par do minute sek lo. Kurkurapan wapas aa jaata hai. Thanda hone ke baad hi dabbe mein bharna." },
  { t: "कॉफी का डिब्बा फ्रिज में नहीं", g: ["coffee","storage","khushbu","drink"], d: "फ्रिज की नमी कॉफी की खुशबू खा जाती है। एयरटाइट डिब्बा, अंधेरी और सूखी जगह — यही सही है।" },
  { t: "Nimbu paani mein kala namak", g: ["nimbu","sharbat","garmi","drink"], d: "Garmi mein nimbu paani ke saath chutki kala namak aur bhuna jeera. Sirf meetha paani se behtar lagta hai aur pasine se gaya namak wapas aata hai." },

  // ---- measuring, baking, odds and ends
  { t: "माप के लिए घर की कटोरी काफी है", g: ["maap","measure","baking","kitchen"], d: "घर की छोटी स्टील कटोरी लगभग आधा कप होती है और चाय का चम्मच लगभग एक टीस्पून। मापने के बर्तन खरीदने की कभी ज़रूरत नहीं पड़ी।" },
  { t: "Cake ke liye dahi, ande ki jagah", g: ["cake","anda","baking","vegetarian"], d: "Ek ande ki jagah chaar chammach gaadha dahi ya aadha mashed kela. Texture thoda alag aata hai par cake phoolta poora hai." },
  { t: "ओवन नहीं है? कढ़ाई में केक", g: ["cake","oven","kadhai","baking"], d: "मोटी कढ़ाई में नमक की परत बिछा कर स्टैंड रखो, टिन चढ़ाओ, ढक कर धीमी आँच पर बेक करो। नमक गर्मी बराबर फैलाता है।" },
  { t: "Anda taza hai ya nahi", g: ["anda","taza","test","kitchen"], d: "Paani ke glass mein anda daalo. Doob ke leta rahe to taza, khada ho jaye to purana par theek, tair jaye to phenk do." },
  { t: "शहद जम गया तो गरम पानी", g: ["shahad","honey","jama","kitchen"], d: "जमा शहद की बोतल गरम पानी के कटोरे में दस मिनट रखो। सीधे गैस या माइक्रोवेव पर मत गरम करो, गुण चले जाते हैं।" },
  { t: "Maida chhanne se pehle do baar", g: ["maida","chhanna","baking","cake"], d: "Maida do baar chhano — hawa milti hai aur cake halka banta hai. Yeh woh ek kadam hai jise sab chhodte hain aur phir cake bhaari banta hai." },
  { t: "बर्फ की ट्रे में बचा हुआ नींबू रस", g: ["nimbu","ice tray","storage","freezer"], d: "नींबू ज़्यादा हैं तो रस निकाल कर बर्फ की ट्रे में जमा दो। एक क्यूब लगभग एक नींबू। महीनों चलता है।" },
  { t: "Kele ke chhilke se chandi", g: ["kela","chandi","chamak","safai"], d: "Kele ke chhilke ke andar wale hisse se chandi ya peetal ragdo, phir sookhe kapde se pochho. Chamak aa jaati hai aur kuch kharch nahi." },
  { t: "लहसुन छीलने के लिए गरम पानी", g: ["lahsun","chilna","jaldi","kitchen"], d: "लहसुन की कलियाँ एक मिनट गरम पानी में डाल दो — छिलका अपने आप ढीला हो जाता है। डिब्बे में डाल कर हिलाना भी काम करता है।" },
  { t: "Kitchen ka kooda roz, warna makkhi", g: ["kooda","makkhi","safai","ghar"], d: "Gile kooda roz raat ko bahar — ek raat chhodne par hi makkhi aur boo aati hai. Dabbe ke neeche thoda soda kooda daalne se madad milti hai." },
];
