import {loadArtIndex,artInventory,folderArtChoices,pairedAnimation} from './studio-art-provider.mjs?v=10';
import {ART_HOSTS,archivedUrl,vaultMotion,vaultStyle,VAULT_STYLES} from './studio-archived-art.mjs?v=11';

// Stable folder ID → Ma-Art family and stock filename. Never match a translated
// title alone (e.g. History is also a network). Preserve custom Studio covers.
const stock = {"folder-08IC2WBN":["anime/discover-anime","4c94ffe586e70522f252a278.png","f755691bb5e0bb48a9613979.png"],
"folder-QCEU9Z9A":["anime/shonen-and-action-anime","2fee67ea1c5545c0cb8dd875.png","c71b84ef869412b3f470d1c6.png"],
"folder-9RP4Z63N":["anime/studio-spotlight","51e5d90ba0e2002911f8dadb.png","7f41d4ca2100c998156f8954.png"],
"folder-JQ8I3SCI":["anime/isekai-and-fantasy-sagas","86c585bf58cf648a35f8bae3.png","183841b35cf2a3ad8fc3a2d6.png"],
"folder-FML2DNZO":["anime/slice-of-life-and-romance","9e20ce1eecc57c0a713aa287.png","b1fe40f2a5ee06772b89cc3b.png"],
"folder-CDMZH7S0":["anime/sports-and-competition-anime","177f8aec4137d7af34633a18.png","2b811b198a3ddec7eefd5fb8.png"],
"folder-BSTRUE01":["based-on/true-story","c5dbb622536a54cd39630621.jpg","306118db3b53d14518483e71.jpg"],
"folder-BSGAME01":["based-on/video-games","76205ac8514f945956e07816.jpg","f5408817cc865abe728a5918.jpg"],
"folder-BSBOOK01":["based-on/books","967f765f6bc71694e701f2cc.jpg","07e3e9451ac26098442a74b9.jpg"],
"folder-BSCOMIC1":["based-on/comics","462e6e090d981601a957a341.jpg","349136fbe7acf9a8c917535a.jpg"],
"folder-BSMYTH01":["based-on/mythology","f3013ff58fbeddd15d652372.jpg","fc19a31e74ecd2f3c9bda2cb.jpg"],
"folder-BSPLAY01":["based-on/play","c5efd6156e4862fa69f64e0f.jpg","9362979e404338071e212564.jpg"],
"folder-BSFAIRY1":["based-on/fairy-tale","6f4fa80c090474cbdd52c132.jpg","c6f8bc40f8413f4ef5478485.jpg"],
"folder-BSTOY001":["based-on/toy","b3923e8ab488cdfb2c7da18a.jpg","defea791d2b7ed26da00bcb8.jpg"],
"folder-BSTVSH01":["based-on/tv-show","394418b915d2f3413a624dd4.jpg","ceeda795424cd5bb8938efeb.jpg"],
"folder-BSSHORT1":["based-on/short-story","8514906cc9147eb0a9445e67.jpg","2e97c6662b4e34b62eb14bcf.jpg"],
"folder-N0O4TY4I":["by-decade/2020s-movies","a2948048301330a4e871b885.png","60914e5f055462cef7b90391.png"],
"folder-RTDIH0YV":["by-decade/10s-movies","cc57580747f15970d8144397.png","e8e7107edd735d235db1e4f2.png"],
"folder-NEK4LQ1T":["by-decade/00s-movies","05b13eb72e89983b05d298bc.png","ad450462e39dc43d2a912990.png"],
"folder-VMYWM6ZK":["by-decade/90s-movies","d547dd874b5ce2516dd3ba9c.png","051ed822bacc5fcdd1a35604.png"],
"folder-8CFPI44Q":["by-decade/80s-movies","d57fffd0c21c762080e75286.png","cb2cf62859d97f826c90b79c.png"],
"folder-FXPDJY5T":["by-decade/70s-movies","3f95100c1df8f69c61510b3e.png","252cd7f7b5091e6619a61270.png"],
"folder-NEW60SMO":["by-decade/60s-movies","ea67ed8babd7793acff1d3a1.png","1423bcbf4aa5a3322e09e671.png"],
"folder-NEW50SMO":["by-decade/50s-movies","d166b52679bc3b5412d93168.png","a585c1bc1ac6b38a7817bfa1.png"],
"folder-25429024":["discover/for-you","25ee5e3fe1144f56179ff8f6.png","ee4ff7d8a58feafbf3cb154d.gif"],
"folder-9D1C5A0D":["discover/new-movies","4d5c2348060fa76cf6816a20.png","3bbc17839b76ea84af7f2a65.png"],
"folder-F5BC0453":["discover/new-series","e5e9050bd1393e42121ce9c7.png","25522273852fbaa07fb2b2f9.png"],
"folder-c2fa6b78":["discover/trending-movies","a2bc973505ddd9d8afb21d7d.png","775ccf1f8a44fa79047d1078.png"],
"folder-4a9b21f7":["discover/trending-tv","0c38bbcfbb06a3a084ad6537.png","5ba7c7f9cf80f1303b5cf66b.png"],
"folder-IHPHVHSB":["discover/top-streaming-movies","37e820c68caa22605d48f099.png","efc942c30b9cca88f9fb4f7f.gif"],
"folder-XUX2DKEX":["discover/top-streaming-series","eb778de6b9bca66be89db8e1.png","b1089032ee196eeee66e5d70.gif"],
"folder-3EO6D18E":["documentaries/true-crime-and-serial-killers","89391c8a48c83a733aead5d3.png","fe5e8083dfb77f3315f1da2c.gif"],
"folder-KQU791FW":["documentaries/nature-wildlife-and-earth","d6722fe421901761147257f0.png","16d28c9c848f01b3d91dbc50.gif"],
"folder-GLXQEJD5":["documentaries/sports-and-athletic-stories","d5179e1389f2d95a076e952d.png","c0d89335757b92272abec298.gif"],
"folder-E7NOL7FT":["documentaries/music-and-concert-documentaries","c889551d6cb85096f578e170.png","1aa679dea82c4f1af1bb1d1f.gif"],
"folder-0WSZMM2X":["documentaries/history-war-and-civilizations","22e04cf6a507829372cb81f3.png","19c1d7858bfda9fcd58d9bee.gif"],
"folder-H9YXHQC8":["documentaries/science-tech-and-cosmos","dd9e3508943772d8572a811a.png","a6dc8ce765cbfe0888d9b8b5.gif"],
"folder-VO70XOOU":["documentaries/investigative-and-scandals","16f5edc767d757db43dcc154.png","a3a3957056bcf4ac46f637d9.gif"],
"folder-3B76E2AD":["film-collections/action-collections","094984bd457defff6d87ae3a.png","f939431333a0eb8e1303b198.png"],
"folder-1EA77FFE":["film-collections/comedy-collections","4b77840d921868bae0323645.png","f49faf0defe64c14e30eed44.png"],
"folder-651D1072":["film-collections/crime-collections","bd632899f22b2b14039cde16.png","e2e4361dab18257b3b5f3dcc.png"],
"folder-283B7C4F":["film-collections/drama-collections","977a482ae1953760bd5b3fa7.png","50f949fd82c795a931cf17aa.png"],
"folder-B362DBAF":["film-collections/family-and-animation-collections","3b829bf62bf93295f3f89133.png","4d978f6f3aea05a746a5a889.png"],
"folder-95E9AAB8":["film-collections/fantasy-collections","fb90b9334b77cbd2feb80889.png","e165cf60ae80d0f860b9864c.png"],
"folder-EFF8894F":["film-collections/horror-collections","df74a05e72b9c91d6453c00b.png","dd281b34e5272bf077d30d16.png"],
"folder-C2A6842E":["film-collections/mystery-collections","8df82c3aa39939645fd5635d.png","4600b9d32438a39cead1b117.png"],
"folder-28BBC0D4":["film-collections/sci-fi-collections","9107fbd923ca6f608ddee694.png","a7e42109ed1717f6abb7bf7c.png"],
"folder-8D387FC0":["film-collections/thriller-collections","58fc483c357b6a22ef8d9faf.png","a9abb3d5c3bc98985ccf19ea.png"],
"folder-C8E270BF":["film-collections/war-collections","91a3c8ec730a643bd04c9e80.png","f997b08a6d5025f5e20f1354.png"],
"folder-JRWZVYWG":["genres/action","49c081d8c4f20a8283620b12.png","764f46a0e9990907cd9dfc05.gif"],
"folder-CSJVDVSC":["genres/adventure","c3d844f7c18deb6f57d81e0c.png","6a9017177004e202c3f334c0.gif"],
"folder-K8CIZ3LO":["genres/animation","33c782170f89a60d82905fff.png","e019806fc567c2418a586c29.gif"],
"folder-AP4ISXTE":["genres/anime","37dd08c515790b3e85bd30cf.png","78879e04bb79dce891caaa24.gif"],
"folder-IWC8T1WM":["genres/comedy","d68bb9d71e9cc87af6b5f5eb.png","d2bb2cd1c0882ffc4fd1104e.gif"],
"folder-DTEQHREL":["genres/crime","3ca047520930cca9e6a4087f.png","4ee4cf299ec8d84953eb01d4.gif"],
"folder-6DUG1MQF":["genres/documentary","07cce994fd9c9309944e63c4.png","1c116fd3ce99a7d062b893a0.gif"],
"folder-8Z2DZVUO":["genres/drama","544d17af2289e1bfc607b1b3.png","83ae3772bc3c55bbf3125b14.gif"],
"folder-FWKG65UR":["genres/family","7638bdf6b721fb1d6e92040a.png","b8acd05d642066e60c75e0ee.gif"],
"folder-ZYDJZBEV":["genres/fantasy","d79f56bac3a8002f5a44d8ee.png","5a16991f0305f67a7e33e031.gif"],
"folder-LCRKWAHO":["genres/history","908dfeaa0c89e970abb9b394.png","56696920077aca2ac850b860.gif"],
"folder-W7VQ4ZGQ":["genres/horror","5a231a15fd8786008fa00134.png","6a3afb43a2857a61d437a7ae.gif"],
"folder-KDRAMA01":["genres/k-drama","316f8d66ea137607accb2686.png","b48b50619462d94185a30d0c.gif"],
"folder-P3VIAWP0":["genres/martial-arts","8a6b119d539d6c17d01f5943.png","50ba2834fdcfdf927c03f7f4.gif"],
"folder-5CTPRQ44":["genres/music-musical","fffe9d9eec02cc44f66d1da8.png","ff6ba98f006adef7da71f25a.gif"],
"folder-KVW3FYE5":["genres/mystery","e0826ba0932e8ca7b99e3c55.png","cbb83fd54b3533b625d7bf26.gif"],
"folder-GXG1NG9E":["genres/romance","61051d345403db3cfd6992de.png","db3a22e7e1ee975dd28a5fa4.gif"],
"folder-d1d8a13d":["genres/romantic-comedy","d4c2f83e3d81de852074cac0.png","fccb51dadc8a85286431e732.gif"],
"folder-edbb0941":["genres/science-fiction","b333db419b19d8e83eacd73b.png","af9f0779634b4ecee2c4eda6.gif"],
"folder-VLDG4GZP":["genres/sports","017ebef5870c540a113b091f.png","15b761419664b20ffd9f9fd4.gif"],
"folder-8B3PEI1Y":["genres/stand-up-comedy","fb9b8682fb41f32746aa9ce5.png","bb0232d54a8e9cbd18b07c5d.gif"],
"folder-Y0JJD3MR":["genres/superhero","2e3d08c38a972aa4b8c4000a.png","ab489d3c20c6026816f40c58.gif"],
"folder-X9YZCXBH":["genres/thriller","d20cc0b211a7f6291c218a5c.png","5e05322ff1fc8b025bf1736a.gif"],
"folder-SY0BJAAJ":["genres/war","0b09702b256e9a97653ee60b.png","196b5c44ba7fdc9f6029fbf8.gif"],
"folder-VHE2JOX2":["genres/western","7744134e235e3ace5bc21615.png","fd6f86a272f8d85558263e96.gif"],
"folder-DAKK95AS":["international/latin-american-cinema","96613866586b6e3d7f5595c5.png","205602ee160648713995d598.gif"],
"folder-6QY0M3IY":["international/north-american-cinema","accdbf7c054d0fd7d93f15c1.png","d094bab1c402f2ff61fad530.gif"],
"folder-75QYR3TP":["international/nordic-cinema","69668476a50424bcde9db1a6.png","42d2847f93d5d95ece28480e.gif"],
"folder-FZ3RIQ1V":["international/east-asian-cinema","1a5b3d6b64d4d3b3517f7dab.png","bdd9f2a8ea54dc30d0b665dc.gif"],
"folder-RN6L9OKY":["international/southeast-asian-cinema","fb6106953ed25f98cae2761a.png","420e167e1de0f54e04718041.gif"],
"folder-7C9RNJ3U":["international/south-asian-cinema","559b26a7767e935a10498ab5.png","4b9000e911f7c6dee4798173.gif"],
"folder-RWNY9QZ0":["international/middle-eastern-cinema","fdfc301b31304b15e13a06b3.png","f24ef2044e544c7d604753d4.gif"],
"folder-1L4QQIKN":["international/african-cinema","f189ee6dd1cd7f3ec83f631e.png","37801073cf0b097a52a10042.gif"],
"folder-1DLH4Q3B":["international/algerian-cinema","b52457476e910635b1181230.png","a33c4e6dbbe63bea19056993.gif"],
"folder-5IS5EIVV":["international/argentine-cinema","c5464b3459b9211a9b79191d.png","6b8cbb2612febbf7bf1838e9.gif"],
"folder-TRWE0E34":["international/australian-cinema","2ada0e31806b697ce6d8f0bc.png","6a5cd7b1becba188b1275f35.gif"],
"folder-Z55EA73B":["international/bangladesh-cinema","915a76a5ae7828edc3f6ae3e.png","c58909a5aee86ccd50d02d53.gif"],
"folder-2YV5HI8I":["international/belgian-cinema","32cdfef3d70dbe087a782cf8.png","991f853103751aa351145e76.gif"],
"folder-VLTMKACY":["international/brazilian-cinema","760af4cc33f6aa0d5b4bd301.png","12e835ffbca620adba2e863f.gif"],
"folder-BICUTNJY":["international/british-cinema","5522b0d18dc365fd95b96e87.png","4a73fd9c31684118b43e0a46.gif"],
"folder-WCOQJ028":["international/canadian-cinema","34cbe5cf72fad2937de9a60f.png","bbcd5bb57b59eb3e8c595683.gif"],
"folder-FI6BJN1Z":["international/chilean-cinema","c03955ba02de8aa6dffc3169.png","17799bdf19cdafc198eca9e9.gif"],
"folder-LHFRZV64":["international/chinese-cinema","94d0749d6400844db5820184.png","92a63530bd06cbb9fad2437f.gif"],
"folder-5069W7D9":["international/colombian-cinema","206ef083a2e753bb639f67c9.png","b286f2313aa7d87223779298.gif"],
"folder-XJ6HNL6G":["international/danish-cinema","e4091e87b05b29634f577c1d.png","9e3f047603c4e87bebf984ee.gif"],
"folder-V9HNQAV1":["international/dutch-cinema","e039e81f630e9f3317598e2e.png","c94ba5dc4031784e1eb49717.gif"],
"folder-0ZI700NE":["international/egyptian-cinema","99163cba4f90dfc8624bba04.png","9071152fa8f8be742c0ba152.gif"],
"folder-D1NICV2Z":["international/emirati-cinema","3cd3c33b4822281be9f7722e.png","39c024bb6422efb05547638f.gif"],
"folder-W2F9SBO8":["international/ethiopian-cinema","4d63027fd131c520e2bb2567.png","303471c5b3a9c43783afbc18.gif"],
"folder-FVCF354Y":["international/filipino-cinema","4fc384ea38596f6c8aa00c1c.png","a0d3edede4c75598364ad24f.gif"],
"folder-5U334FWO":["international/finnish-cinema","7d8f7da3ccaef7c6dfddfa13.png","561034feeb40b571d50842ca.gif"],
"folder-NNKGX3M1":["international/french-cinema","3c96aff81da322e8372ab38a.png","d1e556c32fd73b61e1a05cf9.gif"],
"folder-V2DRW1HY":["international/german-cinema","d7a25541ffad5f6576bc95ba.png","e27af05491352d3dfe387e38.gif"],
"folder-AK9ECCMJ":["international/ghanaian-cinema","bc81107da00e4714ed624206.png","2028561eed1adca6f012bd9d.gif"],
"folder-X8FT0TBR":["international/greek-cinema","5ee8548edffb2621b253da53.png","720f0253bc25e47c0357c5b1.gif"],
"folder-369A49J9":["international/hong-kong-cinema","ed2794996d20eede5d67fd74.png","09c8b492c250dc7229d2190a.gif"],
"folder-U58KOK24":["international/icelandic-cinema","70473fd29eb877c1cc4438bf.png","c313a83ea141df55d07f99fe.gif"],
"folder-NXN7P4SZ":["international/indian-cinema","8bbc6d4d3063776ea6d17540.png","4826868c0b0cdd083a431ff0.gif"],
"folder-UJU5PHHC":["international/indonesian-cinema","87998268d04f3df1d016dfcb.png","c0cc8dd7f4008abef9c77377.gif"],
"folder-VBBN438M":["international/iraqi-cinema","edc7e1798b74a40c605107e2.png","3738e85c0cbec776074cb708.gif"],
"folder-9EYEPU66":["international/irish-cinema","5703a07df9dc7b2b401482de.png","1e3cb1ec5efd2430993b1e8c.gif"],
"folder-2DT7DVAT":["international/israeli-cinema","f9446735fbf876d4ea026a9c.png","88fd85ce3a9e33996afd7e36.gif"],
"folder-2LNN2T93":["international/italian-cinema","f8e9cde5bbc6a1909f6f76be.png","0cc5d1e61973d75e49a3adc3.gif"],
"folder-JLYZGV7Z":["international/japanese-cinema","92302b26b6de28f8579d5306.png","41f86a6c79e257491c0ba100.gif"],
"folder-BPH7ACF1":["international/jordanian-cinema","68196263f37e09cc5e8f9c79.png","895a32a069b4955e51d7edc2.gif"],
"folder-U4QLYE75":["international/kenyan-cinema","65341d3cc4373d6cf45e08ee.png","faa31c370b888c79f510b5b1.gif"],
"folder-2VP221Y7":["international/korean-cinema","75112cb09356bf14b74dc003.png","37cfe05bb19cb9d147d9711b.gif"],
"folder-DWVPX66N":["international/lebanese-cinema","28db79b8dbba27583f92db7a.png","9bf8851adb8c47095ca08f72.gif"],
"folder-F4SMGZBV":["international/mexican-cinema","14547c7de0d7ee6ab7dd5ab6.png","d8417049f4b4593a9c7a1abf.gif"],
"folder-F5XQ4UP6":["international/moroccan-cinema","0f065763fdedf58772a63ce0.png","32b29b0b33bfb34a956178fb.gif"],
"folder-MH8C4JIK":["international/nepali-cinema","976b45cba1f8391b64bf97c0.png","722ae42d0637e23c0ab0edb5.gif"],
"folder-0J1SF1P8":["international/nigerian-cinema","00abddebf666bef60418c3ed.png","0e60a6295f165f2377cfd74f.gif"],
"folder-TT3MZNJE":["international/norwegian-cinema","f60360c797d03f801c6bac48.png","e32ec5e1fcc8428b446def18.gif"],
"folder-OBIM1CC7":["international/pakistani-cinema","d261f01b0a89ba7f484bacc8.png","0c19830ccc49314b55afad7f.gif"],
"folder-Z4R165P4":["international/persian-cinema","241197ea71b54676319c897f.png","266c0b1fbb42f0c4722c3e84.gif"],
"folder-RESMLEJZ":["international/polish-cinema","b3d9b4c74a785f4cbe11c042.png","8584f009280c55c50371efbb.gif"],
"folder-YGB4RL7Z":["international/portuguese-cinema","bed9961ce19c654914f9f6c4.png","e46c61fc0e9600717351a3b8.gif"],
"folder-O96IIZVM":["international/russian-cinema","3cfd3bde8bc65f9358ba568e.png","5da0005c668f485fe82bb7a7.gif"],
"folder-ZP0ZUNHA":["international/saudi-cinema","b63cfa03d70286cc2c4433c0.png","699795075f0464a0c8be26cf.gif"],
"folder-34G8YHUB":["international/senegalese-cinema","287e93060c5859b411f1fc91.png","eb5ec4a0f23348be4afb4b15.gif"],
"folder-8XVOQGAJ":["international/south-african-cinema","509cb1cc3b3b66990e094bea.png","0ff3870a89ac058a7c2cfef8.gif"],
"folder-HCVIGJF9":["international/spanish-cinema","3e4c2de4429b7fe7bc350791.png","314d9317749d8897f8e99ca3.gif"],
"folder-KFJI7SS7":["international/sri-lankan-cinema","8c0df7783a64ef1d17387f02.png","853b77085f6ebf73e09ce4fe.gif"],
"folder-MV0AT0KN":["international/swedish-cinema","e017c8fb09c92a8f0bbad2ad.png","a269dde098c5ca65826a3689.gif"],
"folder-CNVEC5EE":["international/taiwanese-cinema","288c2773a07dec6703422b64.png","d7d64511eaf2edf53e9561ba.gif"],
"folder-Y0KO0JXK":["international/thai-cinema","8a03a1467353057fa6cde9c7.png","053c388cfcc73c314533ccba.gif"],
"folder-ZFQ2TA63":["international/tunisian-cinema","c9503771610ad8f7ca9a626e.png","997e22ffbffd1c494ed6e109.gif"],
"folder-E66OMB1T":["international/turkish-cinema","5ddcb6fa6f8db90d5893cf15.png","5c2f42eb7bc7584ee51ebdeb.gif"],
"folder-CHLCSAJ1":["international/us-cinema","cdfe79a2b415e803305cb278.png","0e97f5f0f615eb81440e3c3d.gif"],
"folder-10NNKWPU":["international/vietnamese-cinema","0898c942e696f3611052ca48.png","732ee6761630958bac9bec79.gif"],
"folder-9RSYJL73":["kids-and-family/discover-family","e528f60b2f1d94c8395f3aa1.png","5a38926d490055b6f1f0fa87.gif"],
"folder-9L1UCO4Y":["kids-and-family/animated-studio-spotlight","d6b08b54615f7a1c9f917802.png","0970250c7c0c5c31d353b846.gif"],
"folder-3DCDF32B":["kids-and-family/family-movie-night","46156aefe55b777aa2d369a3.png","f133dea240e3be90072a7cd4.gif"],
"folder-N8CJYFAA":["kids-and-family/saturday-morning-and-nostalgic-cartoons","06fe9c768373e6b353527c4b.png","bfab3833a213b13d37d2f916.gif"],
"folder-IK22D8R8":["kids-and-family/preschool-toddlers-and-little-kids","dff4ce3dde95529646944f8d.png","06d66b34c1dd0cb0af2c5dcd.gif"],
"folder-9EGSPU2W":["kids-and-family/disney-channel-and-family-tv-series","fe09ee147586fc2a7afaf8ac.png","0185271a3170bf081f405939.gif"],
"folder-W52X6SMF":["moods-and-vibes/cozy-and-comforting","a76463a3fd68e69caf6b6005.png","f04050d35715a9ebd9495bfd.gif"],
"folder-7TSDBZYI":["moods-and-vibes/mind-bending","72c64402af1179c0a1704803.png","541a0b028f4dd7f0652080bd.gif"],
"folder-S21P049B":["moods-and-vibes/adrenaline-rush","c59d992ea068060404415134.png","2050fee2cae04861d41c5cf0.gif"],
"folder-070BQVHR":["moods-and-vibes/epic-and-sweeping","c0a8826022b373dd41002c59.png","c24e8a04d6430602710ca6e0.gif"],
"folder-7AXTM9QX":["moods-and-vibes/feel-good","bc48cee0a315fc6bd138d817.png","a784c4443dcc0b7bf6efba8b.gif"],
"folder-RSVZ5OM5":["moods-and-vibes/slow-burn","faffb75e31c3dd75c0330d68.png","507b3e6e5141e5796f1ce48a.gif"],
"folder-SJGV86EH":["moods-and-vibes/tearjerkers","8fc9918b27910699145b8290.png","fd45ab3af6e0b829e4d2a0d2.gif"],
"folder-VRAANHHD":["moods-and-vibes/80s-and-90s-vibes","97d92ff827836475f40f2308.png","b52cafbd1bea48aad727c7aa.gif"],
"folder-M50463BF":["moods-and-vibes/dark-and-gritty","17e0eef7b129e7940b8f39fa.png","0949061730367cacd964429c.gif"],
"folder-79A8YOOM":["moods-and-vibes/spooky-and-creepy","f467cb7cf8562d916f9019a0.png","fe402b1f95778a266d3b78ac.gif"],
"folder-WZOQKARY":["reality-tv/discover-reality-tv","6ba79c80f53b99cd2a28e4d9.png","51977195bf613d511fbe5d41.gif"],
"folder-LEL50ZXT":["reality-tv/high-stakes-competition-and-survival","3642c2ae8b6267e27c16fd25.png","fb28304d62860f7e1bb7e233.gif"],
"folder-KW5T2ZOD":["reality-tv/juicy-drama-dating-and-relationship","7a2ab2fb84a4f57fcfd9ece0.png","4bc48f108b9271f4efea6eda.gif"],
"folder-JNY5J1DM":["reality-tv/culinary-battles-and-cooking-shows","16c80370fc6022b3136cffa6.png","5b2f231bab1405ca36455a5f.gif"],
"folder-PO82L89F":["reality-tv/real-estate-home-and-lifestyle-makeovers","220a8f3ded6eb92e14b9c9db.png","7813c6d9f254d5c2f4823b07.gif"],
"folder-OJDG0AL6":["reality-tv/game-shows-talent-and-trivia","1f81ee3b026f5ef860184c0a.png","e3c9405e6c2070b459b8e6ef.gif"]};
const groups = new Map([
  ['collection-ERFS5GWK','streaming-services'],['27bda92a-f626-4093-a2ba-0a32dc09437a','networks'],
  ['collection-XB14SDA2','studios'],['collection-1IPJJWUO','actors'],['collection-13LJW3A6','directors']
]);
const names = new Map(VAULT_STYLES);
names.set('cinema','Cinéma');
export function createPicker(inventory) {
  const covers = new Map();
  for (const entry of inventory) {
    if (entry.kind !== 'cover' || entry.language !== 'fr') continue;
    const key = entry.group+'/'+entry.key;
    if (!covers.has(key)) covers.set(key,new Map());
    covers.get(key).set(vaultStyle(entry),entry);
  }
  const cache = new Map();
  function choices(section,folder) {
    const original = Object.hasOwn(stock,folder.id) && stock[folder.id];
    const url = folder.coverImageUrl || '';
    if (original && url.startsWith(archivedUrlPrefix) && url.endsWith('/'+original[1]))
      return covers.get(original[0]);
    const group=groups.get(section.id);
    if (!group || !url.startsWith(archivedUrlPrefix)) return;
    const key=JSON.stringify([section.id,folder.id,url]);
    if (!cache.has(key)) {
      const entries=folderArtChoices(inventory,folder,{},group)
        .filter(x=>x.group===group && x.language!=='fr' && vaultStyle(x));
      cache.set(key,new Map(entries.map(x=>[vaultStyle(x),x])));
    }
    return cache.get(key);
  }
  function decorate(section,folder,style,language) {
    if (style==='original' || (style==='auto' && (language!=='fr'||groups.has(section.id)))) return folder;
    const entry=choices(section,folder)?.get(style==='auto'?'cinema':style);
    if (!entry || (language!=='fr' && entry.language==='fr')) return folder;
    // The French pack pairs two static images. Only replace the factory
    // hover state. User GIFs and animated platform logos have priority.
    const current=folder.focusGifUrl || '';
    const factory=Object.hasOwn(stock,folder.id) && current.startsWith(archivedUrlPrefix)
      && current.endsWith('/'+stock[folder.id][2]);
    const candidate=entry.language==='fr' ? vaultMotion(entry,inventory) : pairedAnimation(entry,inventory);
    // Un aperçu fixe ne doit jamais écraser une animation GIF existante.
    const keepGif=/\.gif(?:[?#]|$)/i.test(current) && !/\.gif$/i.test(candidate?.path||'');
    const motion=(!current || factory) && !keepGif ? candidate : null;
    const out={...folder,coverImageUrl:archivedUrl(entry.path),titleLogoUrl:null,
      hideTitle:true,tileShape:entry.shape||folder.tileShape};
    if (motion && folder.focusGifEnabled!==false) {
      out.focusGifUrl=archivedUrl(motion.path);
      out.focusGifEnabled=true;
    }
    return out;
  }
  return {choices,decorate};
}

const archivedUrlPrefix=ART_HOSTS[0];
let picker, language='fr', style='auto', sectionId='collection-HFTCV0TA';
const overrides=new Map();
const effective=id=>overrides.get(id)||style;
async function ready(){
  if(!picker){
    const status=await loadArtIndex();
    if(!status.loaded || !status.frenchCount) throw Error('Affiches indisponibles. Réessayez avant l’envoi ou choisissez les originales.');
    picker ||= createPicker(artInventory());
  }
  return picker;
}
function visual(c,f){
  const selection=effective(c.id);
  const out=picker?.decorate(c,f,selection,language) || f;
  if(out===f && selection==='auto' && language==='fr' && !Object.hasOwn(stock,f.id)){
    const fallback=window.MaCollectionFrenchArtwork?.localizeFolder(f);
    if(fallback && fallback!==f) return {...fallback,focusGifEnabled:f.focusGifEnabled};
  }
  return out;
}
async function apply(rows){
  if(style!=='original'||overrides.size) await ready();
  return rows.map(c=>({...c,folders:c.folders.map(f=>visual(c,f))}));
}
function follow(value){
  if(!value||value==='keep')return;
  language=value;
}
function fill(select,items,value){
  select.replaceChildren(...items.map(([id,text])=>new Option(text,id,false,id===value)));
}
const pendingMounts=new WeakMap();
async function mount(el,rows,onChange=()=>{}){
  if(!el)return;
  const ticket={};pendingMounts.set(el,ticket);
  el.textContent='Chargement des affiches…';
  el.className='express-art';
  el.dataset.noTranslate='';
  try {await ready();} catch(err){
    if(pendingMounts.get(el)!==ticket)return;
    el.textContent=err.message;
    const retry=document.createElement('button');
    retry.type='button';retry.textContent='Réessayer';retry.onclick=()=>mount(el,rows,onChange);
    const keep=document.createElement('button');
    keep.type='button';keep.textContent='Conserver les originales';
    keep.onclick=()=>{style='original';overrides.clear();el.textContent='Affiches originales conservées.';onChange();};
    el.append(retry,keep);return;
  }
  if(!el.isConnected||pendingMounts.get(el)!==ticket)return;
  el.innerHTML=`<strong>Affiches des catégories</strong>
    <label>Style général<select></select></label>
    <div><label>Catégorie<select></select></label><label>Style de cette catégorie<select></select></label></div>
    <div class="ea-samples"></div><small role="status"></small>`;
  const [all,section,local]=el.querySelectorAll('select');
  const sections=rows.filter(c=>c.folders?.length);
  if(!sections.length){el.textContent='Aucun dossier sélectionné.';return;}
  if(!sections.some(c=>c.id===sectionId))sectionId=sections[0].id;
  fill(section,sections.map(c=>[c.id,c.title]),sectionId);
  const french=language==='fr';
  const styles=new Set();
  for(const c of sections)for(const f of c.folders){
    if(!french&&!groups.has(c.id))continue;
    for(const s of picker.choices(c,f)?.keys()||[])styles.add(s);
  }
  const list=[...names].filter(([s])=>styles.has(s));
  if(!styles.has(style)&&names.has(style)) list.push([style,names.get(style)+' (indisponible)']);
  fill(all,[['auto',french?'Automatique · Français':'Automatique · Originales'],['original','Affiches originales'],...list],style);
  function paint(){
    const c=sections.find(c=>c.id===sectionId);
    const options=new Set();
    if(french||groups.has(c.id))for(const f of c.folders)
      for(const s of picker.choices(c,f)?.keys()||[])options.add(s);
    const chosen=overrides.get(c.id)||'inherit';
    const available=list.filter(([k])=>options.has(k));
    if(names.has(chosen)&&!options.has(chosen)) available.push([chosen,names.get(chosen)+' (indisponible)']);
    fill(local,[['inherit','Style général'],['original','Originales'],...available],chosen);
    const changed=c.folders.map(f=>visual(c,f)).filter((v,i)=>v!==c.folders[i]);
    const track=el.querySelector('.ea-samples');
    track.replaceChildren();
    for(const f of (changed.length?changed:c.folders).slice(0,3)){
      const image=document.createElement('img');
      image.alt=f.title; image.referrerPolicy='no-referrer';image.decoding='async';
      const original=c.folders.find(row=>row.id===f.id)?.coverImageUrl;
      image.onerror=()=>{
        if(original && original!==f.coverImageUrl && image.getAttribute('src')!==original){
          image.alt=f.title+' · aperçu original de secours';
          image.src=original;
        }else image.replaceWith(document.createTextNode(f.title+' · aperçu indisponible'));
      };
      if(f.coverImageUrl){image.src=f.coverImageUrl;track.append(image);}
    }
    el.querySelector('small').textContent=changed.length?
      changed.length+' sur '+c.folders.length+' · '+(groups.has(c.id)?'Visuels de marque':'Affiches françaises')+' · '+(changed[0].localizedArtwork?'Titre français':names.get(effective(c.id)==='auto'?'cinema':effective(c.id))):
      'Affiches originales conservées pour cette catégorie.';
  }
  all.onchange=()=>{style=all.value;paint();onChange();};
  section.onchange=()=>{sectionId=section.value;paint();};
  local.onchange=()=>{if(local.value==='inherit')overrides.delete(sectionId);else overrides.set(sectionId,local.value);paint();onChange();};
  paint();
}
if(typeof window!=='undefined') window.ExpressArt={mount,follow,visual,apply};
