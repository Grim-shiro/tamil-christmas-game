const roundNames=[["Then vs. Now","அன்றும் இன்றும்"],["What on Earth Is That?","இது என்ன பொருள்?"],["Picture This","படத்தைப் பார்த்துப் புதிரை விடுவியுங்கள்"],["Something Isn't Right","ஏதோ சரியில்லை!"],["Connect the Dots","என்ன தொடர்பு?"]];
const raw=[
[
["TN01",100,"What childhood game was played using these two objects?","இந்த இரண்டு பொருட்களையும் வைத்து சிறுவயதில் என்ன விளையாடினார்கள்?","Spinning a wooden top with a string · Pambaram","பம்பரம் சுற்றுவது","Wooden spinning top and string"],
["TN02",100,"What activity do these two objects have in common?","இந்த இரண்டையும் எந்தப் பொழுதுபோக்கிற்குப் பயன்படுத்தலாம்?","Watching movies or recorded videos","படம் பார்ப்பது","VHS cassette and modern streaming television"],
["TN03",200,"Why would someone need a pencil when using this cassette?","இந்தக் கேசட்டைப் பயன்படுத்தும்போது பென்சில் எதற்குத் தேவைப்பட்டது?","Manually winding or rewinding the tape","டேப்பைச் சுற்றுவதற்கு","Cassette and pencil (separate)"],
["TN04",200,"What common kitchen task connects these two tools?","இந்த இரண்டு சமையல் கருவிகளையும் எந்த வேலைக்குப் பயன்படுத்துகிறோம்?","Grinding ingredients, spices or chutney","அரைப்பது","Ammi kal and mixer-grinder"],
["TN05",300,"Before internet calling became common, how could these clues help someone in Canada speak to family in Sri Lanka?","இன்டர்நெட் மூலம் பேசுவது பரவலாகும் முன்பு, கனடாவில் இருந்த ஒருவர் இலங்கையிலுள்ள குடும்பத்தினருடன் பேச இந்தக் குறிப்புகள் எப்படி உதவின?","Prepaid international calling card / long-distance calling service","காலிங் கார்டு","Landline, concealed phone card, Canada–Sri Lanka map"],
["TN06",300,"Match each older object to its modern equivalent.","பழைய பொருட்களை அவற்றின் இன்றைய வடிவங்களுடன் பொருத்துங்கள்.","1–B, 2–C, 3–A (all three)","1–B, 2–C, 3–A","Paper map, address book, film camera / photo gallery, GPS, contacts"]
],
[
["WT01",100,"What childhood object is hiding in this silhouette?","இந்த நிழல் படத்தில் மறைந்திருக்கும் சிறுவயதுப் பொருள் என்ன?","Kite","பட்டம் / காற்றாடி","Kite silhouette"],
["WT02",100,"Can you identify this everyday object from its close-up?","இவ்வளவு அருகில் எடுத்த படத்தைப் பார்த்து இந்தப் பொருளைக் கண்டுபிடிக்க முடியுமா?","Zipper / zip","ஜிப்","Macro zipper teeth"],
["WT03",200,"What Canadian food-making process uses this small object attached to a tree?","மரத்தில் பொருத்தப்பட்டுள்ள இந்தச் சிறிய கருவி கனடாவில் எந்த உணவுப் பொருளைத் தயாரிக்க உதவுகிறது?","Collecting maple sap to make maple syrup","மேப்பிள் மரச்சாறு சேகரித்து மேப்பிள் சிரப் தயாரிப்பது","Maple sap tap close-up"],
["WT04",200,"Which fruit does this unusual surface belong to?","இந்த வித்தியாசமான தோல் எந்தப் பழத்தினுடையது?","Jackfruit","பலாப்பழம்","Macro jackfruit rind"],
["WT05",300,"What traditional kitchen tool contains this small metal component?","இந்தச் சிறிய உலோகப் பகுதி எந்தப் பாரம்பரிய சமையல் கருவியில் இருக்கிறது?","String hopper press / idiyappam press","இடியப்பம் பிழியும் கருவி","Perforated extrusion plate; second angle after 25s"],
["WT06",300,"This small device helped people travel at night. What is it?","இரவில் பயணம் செய்ய உதவிய இந்தச் சிறிய கருவி என்ன?","Bicycle dynamo / bicycle light generator","சைக்கிள் டைனமோ","Two cropped bicycle dynamo angles"]
],
[
["PT01",100,"Which picture comes next?","அடுத்து எந்தப் படம் வரும்?","Gift box","பரிசுப் பெட்டி","sequence"],
["PT02",100,"Which shape completes the design so it looks the same when turned upside down?","தலைகீழாகத் திருப்பினாலும் ஒரே மாதிரியாகத் தெரிய, எந்த வடிவத்தைச் சேர்க்க வேண்டும்?","A — diamond","A — வைர வடிவம்","kolam"],
["PT03",200,"What is the final total?","கடைசியாக வரும் கூட்டுத்தொகை என்ன?","13","13","snacks"],
["PT04",200,"Turn the tray one-quarter turn to the right. Which item will now be at the top?","தட்டை வலப்பக்கமாகக் கால் சுற்று சுற்றினால், எந்தப் பொருள் மேலே வரும்?","D — banana","D — வாழைப்பழம்","tray"],
["PT05",300,"How many squares of all sizes are hidden in this window?","இந்த ஜன்னலில் சிறியதும் பெரியதுமாக மொத்தம் எத்தனை சதுரங்கள் உள்ளன?","14 (9 small, 4 medium, 1 large)","14 சதுரங்கள்","squares"],
["PT06",300,"How many different paths can the gift take to reach the Christmas tree? Move only right or down. Avoid the blocked square.","பரிசுப் பெட்டி மரத்தை அடைய எத்தனை வழிகள் உள்ளன? வலப்பக்கம் அல்லது கீழே மட்டுமே நகரவும். தடை செய்யப்பட்ட கட்டத்தைத் தவிர்க்கவும்.","8 paths","8 வழிகள்","route"]
],
[
["SR01",100,"What is wrong with this snow-clearing tool?","பனியை அகற்றும் இந்தக் கருவியில் என்ன தவறு இருக்கிறது?","A rice-serving spoon instead of a shovel blade","பனி அள்ளும் கரண்டிக்குப் பதில் சோறு பரிமாறும் கரண்டி","Object photograph of spoon-ended snow shovel"],
["SR02",100,"Why has the tea spilled?","தேநீர் ஏன் சிந்தியிருக்கிறது?","The cup is upside down","கோப்பை தலைகீழாக இருக்கிறது","Upside-down teacup and spilled tea"],
["SR03",200,"What unexpected kitchen item is inside these winter boots?","இந்தக் குளிர்கால காலணிகளுக்குள் எந்தச் சமையலறைப் பொருள் இருக்கிறது?","Oven mitts / heat-resistant kitchen gloves instead of socks","சாக்ஸுக்குப் பதில் சூடான பாத்திரங்களைப் பிடிக்கும் சமையல் கையுறைகள்","Oven mitts in boots"],
["SR04",200,"What unusual object is being used as a dinner plate?","எந்த வித்தியாசமான பொருள் சாப்பாட்டுத் தட்டாகப் பயன்படுத்தப்படுகிறது?","A smartphone used as a plate","போனைச் சாப்பாட்டுத் தட்டாகப் பயன்படுத்துவது","Rice and curry on smartphone"],
["SR05",300,"Three objects in this kitchen are in the wrong place. Find all three.","இந்தச் சமையலறையில் மூன்று பொருட்கள் தவறான இடத்தில் இருக்கின்றன. மூன்றையும் கண்டுபிடியுங்கள்.","Remote in the pot; ornaments in the fruit bowl; slippers on the serving platter","பானையில் ரிமோட்; பழக் கிண்ணத்தில் அலங்காரப் பந்துகள்; பரிமாறும் தட்டில் செருப்புகள்","Object-only countertop with three mistakes"],
["SR06",300,"Find the four object changes between these two Christmas tables.","இந்த இரண்டு கிறிஸ்துமஸ் மேசைகளுக்கும் இடையே உள்ள நான்கு மாற்றங்களைக் கண்டுபிடியுங்கள்.","Ornament colour; spoon → fork; cup handle direction; gift ribbon colour","அலங்காரப் பந்தின் நிறம்; கரண்டிக்குப் பதில் முள் கரண்டி; கோப்பைப் பிடியின் திசை; பரிசு ரிப்பனின் நிறம்","Two tabletop photos with four intended changes"]
],
[
["CD01",100,"These objects have different uses but all come from the same tree. Which tree?","வெவ்வேறு பயன்பாடுகளைக் கொண்ட இந்த மூன்று பொருட்களும் ஒரே வகை மரத்திலிருந்து செய்யப்படுகின்றன. அது எந்த மரம்?","Coconut palm","தென்னை மரம்","Coconut shell ladle, midrib broom, coir mat"],
["CD02",100,"What number connects these three pictures?","இந்த மூன்று படங்களையும் இணைக்கும் எண் என்ன?","12 (dozen eggs, clock face, months of year)","பன்னிரண்டு","twelve"],
["CD03",200,"What common material is traditionally used to make these three objects?","இந்த மூன்று பொருட்களையும் தயாரிக்கப் பொதுவாகப் பயன்படுத்தப்படும் பொருள் என்ன?","Rubber","ரப்பர்","Rubber eraser, rubber bands, bicycle tyre"],
["CD04",200,"Although used for different purposes, what shared function connects these three objects?","வெவ்வேறு தேவைகளுக்குப் பயன்படுத்தினாலும், இந்த மூன்று பொருட்களுக்கும் பொதுவான வேலை என்ன?","Insulation / reducing heat transfer","வெப்பம் உள்ளே வருவதையோ வெளியேறுவதையோ தடுப்பது","Oven mitt, thermos, winter coat"],
["CD05",300,"What makes all three of these objects produce their characteristic whistle?","இந்த மூன்றிலும் விசில் சத்தம் வருவதற்குப் பொதுவான காரணம் என்ன?","Steam escaping under pressure","அழுத்தத்துடன் வெளியேறும் நீராவி","Pressure cooker, whistling kettle, steam locomotive"],
["CD06",300,"What traditional method allows all three foods to be kept for longer?","இந்த மூன்று உணவுகளையும் நீண்ட நாட்கள் வைத்திருக்க உதவும் பாரம்பரிய முறை என்ன?","Drying / removing moisture / dehydration","காயவைத்தல் / உலர்த்துதல்","Dried fish, dried chillies, raisins"]
]];
const finaleRaw=[
["GF01",100,"Which portable modern device serves the same purpose as this traditional lamp?","இந்தப் பழைய விளக்கைப் போல, கையில் எடுத்துச் சென்று பயன்படுத்தக்கூடிய இன்றைய கருவி எது?","Torch / flashlight / portable battery lantern","டார்ச் லைட் / மின்விளக்கு","Traditional kerosene lantern"],
["GF02",100,"What traditional kitchen tool is shown in this close-up?","இந்தப் படத்தில் தெரியும் பாரம்பரிய சமையல் கருவி என்ன?","Coconut scraper","தேங்காய் துருவி","Cropped serrated blade and wooden base"],
["GF03",100,"How many triangles are there altogether?","மொத்தம் எத்தனை முக்கோணங்கள் உள்ளன?","6","ஆறு","triangles"],
["GF04",100,"What unusual object is in the microphone stand?","மைக் ஸ்டாண்டில் எந்த வித்தியாசமான பொருள் இருக்கிறது?","Broom / broom handle instead of a microphone","மைக் பதிலாக துடைப்பம்","Broom in microphone stand"],
["GF05",100,"What common visual phenomenon connects these three pictures?","இந்த மூன்று படங்களுக்கும் பொதுவான காட்சி நிகழ்வு என்ன?","Reflection / mirrored images","பிரதிபலிப்பு / பிம்பம்","Polished spoon, mirror, still pond"]
];
const tieRaw=[
["TB01",0,"Three shapes are identical when rotated. Which one is different?","மூன்று வடிவங்களைச் சுழற்றினால் ஒரே மாதிரியாக இருக்கும். எது மட்டும் வித்தியாசமானது?","C — mirror image","C — கண்ணாடிப் பிரதிபலிப்பு","oddgift"],
["TB02",0,"Which ornament is the heaviest?","எந்த அலங்காரப் பொருளின் எடை அதிகம்?","C (C > A > B > D)","C","balance"]
];
const unpack=([id,points,en,ta,answer,answerTa,art])=>({id,points,en,ta,answer,answerTa,art});
const bank=raw.map(r=>r.map(unpack)),finale=finaleRaw.map(unpack),ties=tieRaw.map(unpack);
