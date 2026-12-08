/* French artwork fallback for known stock illustrations from our own Ma-Art archive.
 * The source artwork remains intact in the library. Personal choices, brand logos,
 * platform GIFs and catalogue source IDs are not touched. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.MaCollectionFrenchArtwork=api;
})(typeof window!=="undefined"?window:null, function(){
  "use strict";
  const stock=Object.freeze({
 "folder-08IC2WBN": [
  "Découvrir les animés",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4c94ffe586e70522f252a278.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/220848149f60b7ec81cfa518.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e1cc45ec00dc4372fb30c135.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f755691bb5e0bb48a9613979.png"
 ],
 "folder-QCEU9Z9A": [
  "Shōnen et animés d'action",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2fee67ea1c5545c0cb8dd875.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/545a16519244fdb7a047550a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/13b7c436646e535cbeb2bfcb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c71b84ef869412b3f470d1c6.png"
 ],
 "folder-9RP4Z63N": [
  "Studios d'animation à l'honneur",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/51e5d90ba0e2002911f8dadb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/406a4353be96a67e7b97cb7b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/50b8b5a52ec79daed68f8d9f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7f41d4ca2100c998156f8954.png"
 ],
 "folder-JQ8I3SCI": [
  "Isekai et sagas fantastiques",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/86c585bf58cf648a35f8bae3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/86fbd52b20beb50633416066.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/54e60c1bfca7c5bcf32cf56e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/183841b35cf2a3ad8fc3a2d6.png"
 ],
 "folder-FML2DNZO": [
  "Tranches de vie et romances",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9e20ce1eecc57c0a713aa287.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/29d2dfe5def06d2ebd8387df.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ab0516b374dc217ad283f196.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b1fe40f2a5ee06772b89cc3b.png"
 ],
 "folder-CDMZH7S0": [
  "Animés de sport et de compétition",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/177f8aec4137d7af34633a18.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f49ebfae1b71421af462049b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5efac51dad681967cebfff5b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2b811b198a3ddec7eefd5fb8.png"
 ],
 "folder-BSTRUE01": [
  "Histoires vraies",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c5dbb622536a54cd39630621.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/306118db3b53d14518483e71.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/09ce99ae926013eea6a84540.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/306118db3b53d14518483e71.jpg"
 ],
 "folder-BSGAME01": [
  "Jeux vidéo",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/76205ac8514f945956e07816.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f5408817cc865abe728a5918.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d57e6be5249feb45eb703d8f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f5408817cc865abe728a5918.jpg"
 ],
 "folder-BSBOOK01": [
  "Livres",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/967f765f6bc71694e701f2cc.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/07e3e9451ac26098442a74b9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d7678c9ac3e1c40840a5109a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/07e3e9451ac26098442a74b9.jpg"
 ],
 "folder-BSCOMIC1": [
  "Bandes dessinées",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/462e6e090d981601a957a341.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/349136fbe7acf9a8c917535a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1df120a36efc84044e5810ad.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/349136fbe7acf9a8c917535a.jpg"
 ],
 "folder-BSMYTH01": [
  "Mythologie",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f3013ff58fbeddd15d652372.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fc19a31e74ecd2f3c9bda2cb.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b18358dd86f827877840a95c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fc19a31e74ecd2f3c9bda2cb.jpg"
 ],
 "folder-BSPLAY01": [
  "Jouer",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c5efd6156e4862fa69f64e0f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9362979e404338071e212564.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2aecef284e87405d3ae947a0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9362979e404338071e212564.jpg"
 ],
 "folder-BSFAIRY1": [
  "Contes de fées",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6f4fa80c090474cbdd52c132.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c6f8bc40f8413f4ef5478485.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/870761a49a3903f98617bef1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c6f8bc40f8413f4ef5478485.jpg"
 ],
 "folder-BSTOY001": [
  "Jouets",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b3923e8ab488cdfb2c7da18a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/defea791d2b7ed26da00bcb8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0e58bbda7e30c8fd614e6e5c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/defea791d2b7ed26da00bcb8.jpg"
 ],
 "folder-BSTVSH01": [
  "Émissions de télévision",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/394418b915d2f3413a624dd4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ceeda795424cd5bb8938efeb.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/453fd6310415ed4185b1c0fe.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ceeda795424cd5bb8938efeb.jpg"
 ],
 "folder-BSSHORT1": [
  "Nouvelles littéraires",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8514906cc9147eb0a9445e67.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2e97c6662b4e34b62eb14bcf.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/560da37c108a2595192776d0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2e97c6662b4e34b62eb14bcf.jpg"
 ],
 "folder-N0O4TY4I": [
  "Films et séries des années 2020",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a2948048301330a4e871b885.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/01e9e810f65ab7824462b9e7.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e5e70f088a4b0f61078c87b0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/60914e5f055462cef7b90391.png"
 ],
 "folder-RTDIH0YV": [
  "Films et séries des années 2010",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cc57580747f15970d8144397.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/b85fe968d1c7d158e4173fe2.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bf01264f527cd32d2dfd5c4f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e8e7107edd735d235db1e4f2.png"
 ],
 "folder-NEK4LQ1T": [
  "Films et séries des années 2000",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/05b13eb72e89983b05d298bc.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/848887df02566a98d2dd34d7.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0921210c3f6355f8ca9ab8fd.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ad450462e39dc43d2a912990.png"
 ],
 "folder-VMYWM6ZK": [
  "Films et séries des années 1990",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d547dd874b5ce2516dd3ba9c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/0f275022ff56c5a8c21d26e1.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/34e248fa236f87ac08c3484d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/051ed822bacc5fcdd1a35604.png"
 ],
 "folder-8CFPI44Q": [
  "Films et séries des années 1980",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d57fffd0c21c762080e75286.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/b3217a65d44512219fb2bcbd.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ae029afb4b2802ad97f8a7aa.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cb2cf62859d97f826c90b79c.png"
 ],
 "folder-FXPDJY5T": [
  "Films et séries des années 1970",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3f95100c1df8f69c61510b3e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/75bd33aa794dadb22f8edafd.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6002dce3ecd230d0c912c7a8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/252cd7f7b5091e6619a61270.png"
 ],
 "folder-NEW60SMO": [
  "Films et séries des années 1960",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ea67ed8babd7793acff1d3a1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/154c767face4cf73e1cf5368.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0eeffb79af0195e6687260dd.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1423bcbf4aa5a3322e09e671.png"
 ],
 "folder-NEW50SMO": [
  "Films et séries des années 1950",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d166b52679bc3b5412d93168.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/8dd962c54dfedabcd109ab58.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/99c34c1dda4a1c82137e86c0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a585c1bc1ac6b38a7817bfa1.png"
 ],
 "folder-3EO6D18E": [
  "Affaires criminelles et tueurs en série",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/89391c8a48c83a733aead5d3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2f3e278726beb06f8c278e8b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a1cebbaf77fc883d94073e4a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fe5e8083dfb77f3315f1da2c.gif"
 ],
 "folder-KQU791FW": [
  "Nature, faune sauvage et planète",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d6722fe421901761147257f0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cf220653de1950ed76426e1f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/753a596acc154ebef56d9ae3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/16d28c9c848f01b3d91dbc50.gif"
 ],
 "folder-GLXQEJD5": [
  "Histoires de sport et d'athlètes",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d5179e1389f2d95a076e952d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/90be41017727c1e803ad5117.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6c0db64b9b1aa4c8afb47096.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c0d89335757b92272abec298.gif"
 ],
 "folder-E7NOL7FT": [
  "Documentaires musicaux et concerts",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c889551d6cb85096f578e170.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f13afde3b1d3ac92d0fd79df.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6e3f5dbc3c498d83c13d084f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1aa679dea82c4f1af1bb1d1f.gif"
 ],
 "folder-0WSZMM2X": [
  "Histoire, guerres et civilisations",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/22e04cf6a507829372cb81f3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/009d3e7fe012c8399a497c04.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e2e9222130f55e4d25a78a9a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/19c1d7858bfda9fcd58d9bee.gif"
 ],
 "folder-H9YXHQC8": [
  "Sciences, technologies et cosmos",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/dd9e3508943772d8572a811a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/645e9708053f16a78565e6ec.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a8c97c44b5d09160199b7269.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a6dc8ce765cbfe0888d9b8b5.gif"
 ],
 "folder-VO70XOOU": [
  "Enquêtes et scandales",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/16f5edc767d757db43dcc154.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/197d06a5389bb3e44ece5857.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5b1a201cf977f8b8e16b071c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a3a3957056bcf4ac46f637d9.gif"
 ],
 "folder-3B76E2AD": [
  "Collections de films d'action",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/094984bd457defff6d87ae3a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/96f8d46c3e3769f393cbc9c2.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/34af6958cb1283ce93b3b444.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f939431333a0eb8e1303b198.png"
 ],
 "folder-1EA77FFE": [
  "Collections de comédies",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4b77840d921868bae0323645.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/4799ffa8ac49c18263c1c919.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fc8c71c02b32b081bc394b7d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f49faf0defe64c14e30eed44.png"
 ],
 "folder-651D1072": [
  "Collections de films policiers",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bd632899f22b2b14039cde16.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/5c02d76e50d812febf0e73db.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7dc42d0cf097c6f63d7c03d3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e2e4361dab18257b3b5f3dcc.png"
 ],
 "folder-283B7C4F": [
  "Collections de drames",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/977a482ae1953760bd5b3fa7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/6f9b9c6ef260a591c7b80f68.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6d12d7806fa2ad3f35c2056b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/50f949fd82c795a931cf17aa.png"
 ],
 "folder-B362DBAF": [
  "Collections familiales et d'animation",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3b829bf62bf93295f3f89133.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/55749fd3c098983be44c6cba.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d4c328706bd9c794e707ce69.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4d978f6f3aea05a746a5a889.png"
 ],
 "folder-95E9AAB8": [
  "Collections fantastiques",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fb90b9334b77cbd2feb80889.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/96ddb544b385f28fd6f1c115.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bf7704d9c91e1210be5400d2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e165cf60ae80d0f860b9864c.png"
 ],
 "folder-EFF8894F": [
  "Collections de films d'horreur",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/df74a05e72b9c91d6453c00b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/e5bb740779047d90357ebaf7.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5a613cfb18da7ab6d665ceac.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/dd281b34e5272bf077d30d16.png"
 ],
 "folder-C2A6842E": [
  "Collections de films à suspense",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8df82c3aa39939645fd5635d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/f739825a59e28a4cbaadc352.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2c569106456e16063ec458a7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4600b9d32438a39cead1b117.png"
 ],
 "folder-28BBC0D4": [
  "Collections de science-fiction",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9107fbd923ca6f608ddee694.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/d23b3bfdef8baecb64c38c8b.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0608f54a0e394ea7f4384550.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a7e42109ed1717f6abb7bf7c.png"
 ],
 "folder-8D387FC0": [
  "Collections de thrillers",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/58fc483c357b6a22ef8d9faf.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/b6c16ad1b93577e0f46b61f6.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/6175feb95097701381801e11.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a9abb3d5c3bc98985ccf19ea.png"
 ],
 "folder-C8E270BF": [
  "Collections de films de guerre",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/91a3c8ec730a643bd04c9e80.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/2cdf93553c421e929ab9cb29.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4e4433cd26bc1f0bb982ee68.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f997b08a6d5025f5e20f1354.png"
 ],
 "folder-AO9B0UT3": [
  "Collection 28 jours / semaines / ans plus tard",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/182b050be4a1e1e3119897b5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/64c7b6c9d316565e83fe5cb3.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f7385833706dc0d9fcb30cfb.png",
  null
 ],
 "folder-F41E9238": [
  "Collection Aladdin",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a617800ea59c816c59f26398.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b1b88eedbb0a94fbeb0e684d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/efca2fe111f4f5de0f57ba2c.png",
  null
 ],
 "folder-66907F25": [
  "Collection Alien vs. Predator",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/8b34d0d77222325f1525acc4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/712c1628f3b6df7fa26f35ef.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4f8db46e2b97d151c769cf10.png",
  null
 ],
 "folder-1NP3H9XV": [
  "Collection Annabelle",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0e08ef5eceab43775254cd91.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ae7067dec48eabb92e043361.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ffce77c8aa8cf2c1d7cce545.png",
  null
 ],
 "folder-F49819FR": [
  "Collection Avatar",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/127ab0b9aac8a0fa14a6a631.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/67a50ec4850eb12ab4fd9c6e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/50bcafe257bdca7c1e978566.png",
  null
 ],
 "folder-545318AB": [
  "Collection Basic Instinct",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9e603cabd73eed7d131c98d1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/745c24ced82841ab783ba14e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7c765762ea4afb242f9d77ef.png",
  null
 ],
 "folder-3EDDDA75": [
  "Collection Batman — 1989-1997",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/48973038d2da19f48b4a3b5c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a538a3e92b2e523dd4cb8153.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/e1570d67de3380019fdcd321.png",
  null
 ],
 "folder-B0C69755": [
  "Collection La Belle et la Bête",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/3606bb52e4d9cb1a3591bf92.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/205e5e1c45faeda659ff3e0a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d7dd35af0cf40998b354a9ca.png",
  null
 ],
 "folder-170B1B57": [
  "Collection Bill Et Ted",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/41da6e166d25e3c270222e7e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/fe0dc05777c924b27b95bce1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d8ed2157f388404a3da538b0.png",
  null
 ],
 "folder-7BEF8127": [
  "Collection Candyman",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/07aded81c5965c70159602e0.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7204518da97e36efeb1d457e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/db44e4fcaad3dacbdaeca2ef.png",
  null
 ],
 "folder-EVAMV5SA": [
  "Collection Le Choc des Titans",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/586e4b1413b8910188be823f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/762475af6873f23df02bf2a6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f541287e1b2832dc8cf9c121.png",
  null
 ],
 "folder-YOI5X3WM": [
  "Collection Tempête de boulettes géantes",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/83e49346ff55ef1f78dc14a8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/37f7c5ff652a1a60782d0434.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ca0de32cb7294b8f705cb3ac.png",
  null
 ],
 "folder-B4E8C290": [
  "Collection Conan the Barbarian",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/8439b0b7dd1a412abf0f3ebe.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/450d872e9bb185545f76d2c4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b5f88068fffddfb7efa0abda.png",
  null
 ],
 "folder-31D5B2FE": [
  "Collection Death Wish",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b8a0f795ea64db3c7d7590bb.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/dd16f6dc65290b03ac39c7ba.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/82127eeff33128b689be3f4f.png",
  null
 ],
 "folder-8C0F231B": [
  "Collection Dumb Et Dumber",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/69ae17cd9db893d9767849cf.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9354420f8c1178735fad26e7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/29674da51bcf7f2ec3f6368e.png",
  null
 ],
 "folder-B49FDAE1": [
  "Collection Escape Plan",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a29b857579d8c8da84191347.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/fe57a0f244575240a5bf41d7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f21f1a1b0add1f6111a69bb9.png",
  null
 ],
 "folder-6A318DF1": [
  "Collection Extraction",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/cbc29683c58bd51b15833fdb.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/fe7e9be74473a9d0f9dd743e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/60718291986c9213e628a637.png",
  null
 ],
 "folder-M8NF0CBI": [
  "Collection G.I. Joe — prises de vues réelles",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/47f1f4a6c28edfe09b446124.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4f51b65a87acc172ad2a75ff.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0f57ba8ad67614d0d988298d.png",
  null
 ],
 "folder-WWCP4J8A": [
  "Collection Copains pour toujours",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1bee66f2dcf2702ec01af150.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3fba9f16d5ade886884a7a52.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/11de7f53349e5979f2f26cbf.png",
  null
 ],
 "folder-C7534995": [
  "Collection Harold Et Kumar",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7dd10526be5b6ed5d5e5cfcd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/21c67f00306b8ea428444364.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/1f2ff59852dcaef834ac4915.png",
  null
 ],
 "folder-01D6F102": [
  "Collection La Chute",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/0e05f9340a9905966dc95bab.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b7f73a5af381c011f3ca1de1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a9534442e2202cedf07fbb98.png",
  null
 ],
 "folder-8741500F": [
  "Collection Hellboy",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b4d6e6f57116efbbc7b70fe0.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9722ebde27e47387357715db.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d7bdea7ae8a196b74fa95521.png",
  null
 ],
 "folder-ZWC6BB73": [
  "Collection Highlander",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/44976b3ddae0879d89e1dc55.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3c39508e38f617c6d042bf8d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/752ea70350dda02c01b65ea6.png",
  null
 ],
 "folder-L6VU4T1V": [
  "Collection Comment tuer son boss ?",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4ca499354bdfba98c202e904.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/253f614f18d591a03c0e1b46.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f121ef600663acaaabc5fae2.png",
  null
 ],
 "folder-WKWXVLKA": [
  "Collection Vice-versa",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a13b4dae8f45328ff97b6b4d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a03f7c08ea5e364567a09875.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3a7972e60f88537985d17377.png",
  null
 ],
 "folder-BD340B72": [
  "Collection Ip Man",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4251bd5985098c48dd7b4d7d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/b952b9bca3043fe80fb88cf5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/830bd209e865bdc316d1c916.png",
  null
 ],
 "folder-MPLDA6KJ": [
  "Collection Jack Reacher",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9bf867403045f7f917d3bc0f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a1704f37a849f8757f3bc2dc.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e7b0bba081a0f2152e48325d.png",
  null
 ],
 "folder-B0KZUYHR": [
  "Collection Jeepers Creepers",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bc2abe9ae8e97d53b01950cb.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0dbae0d32c50aefdda01843f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f191138a69c61204aca16eb5.png",
  null
 ],
 "folder-550AEEF9": [
  "Collection Johnny English",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/84b234a5d0105199a37fa872.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7ac99e332a6d8b943c6c9c60.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f5daf12b993e27a8d8e502bc.png",
  null
 ],
 "folder-1187D75D": [
  "Collection Kick-Ass",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f7cdc77128d2fa3fc613a3b2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2b000939b75e246b7a04c881.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/e29d026fba8f43b08b2ef072.png",
  null
 ],
 "folder-5N39A7GE": [
  "King Kong — 1976",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/3d0610d2a1131dbce1271630.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/4954ad8e7862c018b83c6936.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/3dad9fff990e25c6470876ba.png",
  null
 ],
 "folder-BD2E1EF7": [
  "Collection Look Who's Talking",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9aac76e315d5348cfbeff3c5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5b04700b2365790a79ef003f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4444765e377c86c698f98d3c.png",
  null
 ],
 "folder-P0P1OKQT": [
  "Collection Men in Black",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/4777aecc98c2a1731b5212fd.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/ecbd5e8a25abe1ba2dc7f08c.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/af157a1da6b5040e43f3380f.png",
  null
 ],
 "folder-ZIPRVS3O": [
  "Collection Les Minions",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/aaa368a96021a075e9cd8a6e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b75081aa349a36678fd9ada8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/03b35b4fd02a8a0e53767ea4.png",
  null
 ],
 "folder-84272982": [
  "Collection Mortal Kombat",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/e57535a9fc7fde3113211bbd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ac84c993c178880729939cdf.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/93c51f3647e3e8ade05693ec.png",
  null
 ],
 "folder-92D6C127": [
  "Collection Mulan",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4185d79afaf085ed2644adc0.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2ae2bbd47377f35b7640f26b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/3a09f7b01e785076c0f2b043.png",
  null
 ],
 "folder-C65D5F8E": [
  "Collection Ong Bak",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/de5dcde8f7f5489439d1f4ec.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/6c85fa80295acd2b9f47771a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2e0b111704524eb785405332.png",
  null
 ],
 "folder-B791D449": [
  "Collection Les Rebelles de la forêt",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5dfa05b684fdd4fcb2e17f1b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2bf16b9ce8f22564fc0368a3.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2010cb541922b0754b0f28c2.png",
  null
 ],
 "folder-02D0DACC": [
  "Collection Phantasm",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/73a9f07fa8512c482289bb21.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/915403513a55015b6d49dd7a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/3266226544ce3806cb938d5f.png",
  null
 ],
 "folder-5WWDM0GW": [
  "La Planète des singes — saga originale",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/896cc7f392d821a33f5d7597.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/9940819cad2743a756a9d42f.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f6d88095936569ba9b5a5f1c.png",
  null
 ],
 "folder-O4YH9LT7": [
  "Collection La Planète des singes — nouvelle saga",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/aab3efd3e10b2f899602f40a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/99d39cefd524496aca14570b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3cb86e0485b6fb3360583013.png",
  null
 ],
 "folder-2A875AEE": [
  "Collection Police Academy",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/c5f5923657a9653110e368d9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/212a9c6cc6f127e47afda5ba.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/c06e781715971b6763c16098.png",
  null
 ],
 "folder-3BFFE3B1": [
  "Collection Police Story",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/e2b7c53c2f82e4ccdc983433.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f2a993846a8fdcaea6d962df.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ebaf6447f2429aff410a710d.png",
  null
 ],
 "folder-B6B1A3F5": [
  "Collection Psychose",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9422292ff456833559d55d9e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/1300f4466e92445803009c40.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ccddb011c102ae11cbae4d76.png",
  null
 ],
 "folder-APQ8HRDA": [
  "Collection Mise à l'épreuve",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8879033060367df25fb7fd0b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1facd1c90b4e49819005a20a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/372a2c77304a371e4f3c9b7d.png",
  null
 ],
 "folder-565F8621": [
  "Collection Shaft",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a71ccbd6a0eff3217c0879b8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4ea040ee968e17fbd6f204ba.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/033e2da91124e06a74d26407.png",
  null
 ],
 "folder-6CB17807": [
  "Collection Silent Hill",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2b84e204f6130b1eebacdf45.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/8627d1b1559e52a8f78e268d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f18994dae4a093e035c4efc3.png",
  null
 ],
 "folder-0589401B": [
  "Collection Sinister",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/db7ff95fec18264d28b026f4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5c3964cf4a973eaf8426ab21.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/749bfeffad8ce68bf7b1fff1.png",
  null
 ],
 "folder-81751D14": [
  "Collection Speed",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/66df48d64747076c1f1e73b1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a2382c2d98b92dbae79d32a7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/be58ed03eff4e53e0cf920af.png",
  null
 ],
 "folder-D137967F": [
  "Collection Spy Kids",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/836b1b7543d8d9163d08fee8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ec8aef86564dd072d1011c7b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2fd8f46a8df83b7cb5af68e1.png",
  null
 ],
 "folder-B4D2E50F": [
  "Star Trek : films de La Nouvelle Génération",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/8ce0df2f2f1e239e754a71c8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/870d7afa51b50fa245b7c120.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/c8a45f66fdfa1e797e2ee28f.png",
  null
 ],
 "folder-C35AE282": [
  "Star Trek : films de la série originale",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/9e387a32559ac5365b454147.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/706d0b31487e544ca16115aa.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/47d34e2b465be7c506d22a05.png",
  null
 ],
 "folder-40C5BBFC": [
  "Collection Superman — classiques",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/1846b3d99fb9db9baadb9bbd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/0d53cdd86783b3e615300231.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/505a670ac1e06061a5b886f9.png",
  null
 ],
 "folder-AOC9T1JO": [
  "Collection Taken",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d3a461ac4cb21d736dcff8cd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/82325ed696cee6b83b303052.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/82b37dd64548351d84a25af0.png",
  null
 ],
 "folder-1XNML48R": [
  "Collection Ted",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/82ac80c8579616007410930b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f47293dabfd07c7e5a92ddec.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/40118e06257bcc73ecfdeafb.png",
  null
 ],
 "folder-A56F1044": [
  "Collection Tortues Ninja",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/45e19d85b60c1263fed107fd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/eb97bed993e33f5d97060a03.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/6b644d2a2586b993f24cdd3a.png",
  null
 ],
 "folder-IDUJJRK7": [
  "Collection Massacre à la tronçonneuse",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f4c20725a6b90bb513b4f308.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/176cd5febd78612919645721.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9e6f774da23ba301264427e7.png",
  null
 ],
 "folder-VY74USVO": [
  "La Famille Addams — animation",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/bef80046b7028229bd855644.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/imkaptain.github.io/c6b513dc2e62ebfa3d61367c.webp",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2e7ad1f657a1298f056a45de.png",
  null
 ],
 "folder-1F3CA0F4": [
  "Collection Amityville",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/220c68fcca5af3a45ea819da.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/1fb368bff905b063657d2958.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/dff45696630846baf4a06562.png",
  null
 ],
 "folder-59YRE6DB": [
  "Collection Avengers",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0c9d34471667d4ae82f05d30.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ca17836ebd8963a2f5a7cbe9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b4f5ebaa441b26a0bd61b5e9.png",
  null
 ],
 "folder-8C2EB350": [
  "Trilogie Before",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ed6a232bf4c31e48b713d5f6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/ce4e3e093253a9e0e12bef33.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/73aaef087e1a3ab6dafe8915.png",
  null
 ],
 "folder-5E9D25FA": [
  "Collection The Chronicles of Riddick",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/f0d5fda73741be8d7be5157b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/30e32827c1325304ac06719e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/6bb8ed8bf9d2addef9e46e5d.png",
  null
 ],
 "folder-ED9B6BAB": [
  "Collection The Crow",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/c49c1a6e30b54a316704bea0.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d69036d1fb92721b4f4fc06b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/55e17a3a632854790be7933a.png",
  null
 ],
 "folder-322296C6": [
  "Collection La Mouche",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/62ccb92cdbdb88b217d0e47c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7a4c80c3e5f645ed71cab850.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5763da957cc11932aee326f2.png",
  null
 ],
 "folder-2GGVV5KS": [
  "Collection Hitman Et Bodyguard",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fea75a7538aee48034219a01.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8b64df26b8f1c9334cb1e7d5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/88e6e07a58172bb19a824b5f.png",
  null
 ],
 "folder-C54E7AC3": [
  "Collection Jack Ryan",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a40ab1772d91d6abdb4c92e1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/4d8730ba7d40a59acd9a25d5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/bf7eb7c044be34eca7da9b3e.png",
  null
 ],
 "folder-764AB5EC": [
  "Collection Le Petit Dinosaure",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/2ea6c15588aba9cd53b097d9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/223b40ac1ba03c4fb45a2695.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5c15f93cc0c83f3f3b65572c.png",
  null
 ],
 "folder-5C598ACF": [
  "Collection Le Roi lion",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/06d7a9f7c430e2d3c63cf98b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/e2ffc70bb2c280e094bf6fe2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5be33017775e5a920d6c3ee7.png",
  null
 ],
 "folder-83BBDF9E": [
  "Collection La Petite Sirène",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/59f3c882820b8275863813f6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/1a551b99c225df15423f74a6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/fa921692518cb2aeb1ba3dfd.png",
  null
 ],
 "folder-B1AA1DFB": [
  "Collection The Meg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d571c6a942cbe90308b16620.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/65f57529eeb47809ed0a029f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/da6347d9cb3de75512858acd.png",
  null
 ],
 "folder-8AECD2FF": [
  "Collection Y a-t-il un flic… ?",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/667953b43bc07ae9093dd9dd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/93a22819f8425c2402c20881.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a267bc19ca8398986f0bbf10.png",
  null
 ],
 "folder-0NH4J7MZ": [
  "Collection La Nonne",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9998df144fda0e7abfc4c638.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/afce309447fb502e0a3893a2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4fcbbbeb417b8dd0e91830f4.png",
  null
 ],
 "folder-CDEB2EBB": [
  "La Panthère rose — saga originale",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/a912ad96fa2220272069a04e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/02a88c598aeafbdce48f28b9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/11be992e801f77b6c645add8.png",
  null
 ],
 "folder-7F73CA21": [
  "La Panthère rose — nouvelle saga",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/7c9e79c7d9fa93625f898f6c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/343ff0a66ec4797210fdf802.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/434bbe33fa012bf8e090c1b9.png",
  null
 ],
 "folder-A8678P2N": [
  "Collection The Raid",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f4df22538c9fa076a66277ce.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/392638311116a22f26fd1b37.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/013c6288a3604ffa23f2592c.png",
  null
 ],
 "folder-EB28323E": [
  "Collection Tomb Raider",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/5e0c3d24dacddbc6cc804a2b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/d1110dae677f7278622cde35.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/image.tmdb.org/96e48b77513999722a1ba870.png",
  null
 ],
 "folder-YF147GV8": [
  "Collection Zombieland",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9b7f9b2b6360a51620741946.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c64553858c7aed995525fa7f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8ce4cb261bb294b2c0310889.png",
  null
 ],
 "folder-CSJVDVSC": [
  "Aventure",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c3d844f7c18deb6f57d81e0c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/151c5a363bfd500461d238d6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a878f8ef02d3c2c0819ca29f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6a9017177004e202c3f334c0.gif"
 ],
 "folder-AP4ISXTE": [
  "Animés",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/37dd08c515790b3e85bd30cf.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cabecbbec14bbd9c28d0eb24.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/deb0609f04514b96c55909fb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/78879e04bb79dce891caaa24.gif"
 ],
 "folder-IWC8T1WM": [
  "Comédie",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d68bb9d71e9cc87af6b5f5eb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c887e87d4f4c5859606975da.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/66b01c97dfbcee82297eb423.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d2bb2cd1c0882ffc4fd1104e.gif"
 ],
 "folder-DTEQHREL": [
  "Policier",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3ca047520930cca9e6a4087f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/20554e5b729ff31f26b9fc8b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/704dabf0d9d79e07d6969d9f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4ee4cf299ec8d84953eb01d4.gif"
 ],
 "folder-6DUG1MQF": [
  "Documentaire",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/07cce994fd9c9309944e63c4.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/57ee4018f228bde761d58a3c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/f85fd9b6ebf5c83082cbc5b7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1c116fd3ce99a7d062b893a0.gif"
 ],
 "folder-8Z2DZVUO": [
  "Drame",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/544d17af2289e1bfc607b1b3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/992a4fab9696df5392ac11d0.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/7f43b045c4cf27bd4a83df94.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/83ae3772bc3c55bbf3125b14.gif"
 ],
 "folder-FWKG65UR": [
  "Famille",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7638bdf6b721fb1d6e92040a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8da0826099f8fa221624be6d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/eae80a0b579ba770a66c1507.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b8acd05d642066e60c75e0ee.gif"
 ],
 "folder-ZYDJZBEV": [
  "Fantastique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d79f56bac3a8002f5a44d8ee.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f5c9d0957c2019b0a5ce0c08.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/4925d10e5605f0480478babf.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5a16991f0305f67a7e33e031.gif"
 ],
 "folder-W7VQ4ZGQ": [
  "Horreur",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5a231a15fd8786008fa00134.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f431abcbdb175dc79b9db12c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/36339466fa668fd470d3a942.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6a3afb43a2857a61d437a7ae.gif"
 ],
 "folder-KDRAMA01": [
  "Dramas coréens",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/316f8d66ea137607accb2686.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/eb71d339c52803d3b962f8d1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b53fa7364053a71727b9f7dd.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b48b50619462d94185a30d0c.gif"
 ],
 "folder-P3VIAWP0": [
  "Arts martiaux",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8a6b119d539d6c17d01f5943.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1d7fc39045b6ade46daeb8b9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a56624c57301fdb4be1c5340.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/50ba2834fdcfdf927c03f7f4.gif"
 ],
 "folder-5CTPRQ44": [
  "Musique et comédies musicales",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fffe9d9eec02cc44f66d1da8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/972dc9eec1903b8c089ae4b1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b00a83e4a1bd6be1c32ebf15.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ff6ba98f006adef7da71f25a.gif"
 ],
 "folder-KVW3FYE5": [
  "Mystère",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e0826ba0932e8ca7b99e3c55.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5a9fabec474c967a345f0e54.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/github.com/9e4bda23811a7d8589770fc6.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cbb83fd54b3533b625d7bf26.gif"
 ],
 "folder-d1d8a13d": [
  "Comédie romantique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d4c2f83e3d81de852074cac0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7ebdef60f03f520de4b9339c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8686c672eed0505e4d334fb8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fccb51dadc8a85286431e732.gif"
 ],
 "folder-edbb0941": [
  "Science-fiction",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b333db419b19d8e83eacd73b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/83b9d7ef7c9ef9abbefdde89.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b45b5cca9c8b7b8f0732e2f7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/af9f0779634b4ecee2c4eda6.gif"
 ],
 "folder-VLDG4GZP": [
  "Sport",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/017ebef5870c540a113b091f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/49b74f08587a6b80dd68aa41.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/063275a332a2f0cb4c92734f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/15b761419664b20ffd9f9fd4.gif"
 ],
 "folder-8B3PEI1Y": [
  "Stand-up",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fb9b8682fb41f32746aa9ce5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/87f7e583754cbec9efaada36.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c0ff884e12b908eb595b08d1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bb0232d54a8e9cbd18b07c5d.gif"
 ],
 "folder-Y0JJD3MR": [
  "Super-héros",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2e3d08c38a972aa4b8c4000a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d6f561c3aa61e9079644009d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/147e8a3d46894b67cb4cef85.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ab489d3c20c6026816f40c58.gif"
 ],
 "folder-SY0BJAAJ": [
  "Guerre",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0b09702b256e9a97653ee60b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/facaa6ca96580e531bfe22a5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/90b7668ecdc1976ffbcaeca2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/196b5c44ba7fdc9f6029fbf8.gif"
 ],
 "folder-DAKK95AS": [
  "Cinéma latino-américain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/96613866586b6e3d7f5595c5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b69cdb596160d0d6d900f697.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7c110005d33fc4759ce23c2d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/205602ee160648713995d598.gif"
 ],
 "folder-6QY0M3IY": [
  "Cinéma nord-américain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/accdbf7c054d0fd7d93f15c1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/99dbe9c8043bacbb3c755996.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ee77639a943e95560fb0f100.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d094bab1c402f2ff61fad530.gif"
 ],
 "folder-75QYR3TP": [
  "Cinéma nordique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/69668476a50424bcde9db1a6.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bb31d8ad53834b55e238b11c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c243374f3366d1ae988212ff.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/42d2847f93d5d95ece28480e.gif"
 ],
 "folder-FZ3RIQ1V": [
  "Cinéma d'Asie de l'Est",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1a5b3d6b64d4d3b3517f7dab.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/05f0202a56341bc157845ac3.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9ce1382bebd110a056781051.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bdd9f2a8ea54dc30d0b665dc.gif"
 ],
 "folder-RN6L9OKY": [
  "Cinéma d'Asie du Sud-Est",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fb6106953ed25f98cae2761a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e79a07a07336c49219f0f86f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/960057df82cbe3f7be8feba1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/420e167e1de0f54e04718041.gif"
 ],
 "folder-7C9RNJ3U": [
  "Cinéma sud-asiatique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/559b26a7767e935a10498ab5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e18a65c53cd2f67ae72696a2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2510cd1e57e5feb4372b8fe3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4b9000e911f7c6dee4798173.gif"
 ],
 "folder-RWNY9QZ0": [
  "Cinéma du Moyen-Orient",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fdfc301b31304b15e13a06b3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c866e5519219171bed298c92.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/84a821e406049d5597e87638.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f24ef2044e544c7d604753d4.gif"
 ],
 "folder-1L4QQIKN": [
  "Cinéma africain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f189ee6dd1cd7f3ec83f631e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b73912f747af8d70d745c095.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/28f273d2d613d4a595275dfe.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/37801073cf0b097a52a10042.gif"
 ],
 "folder-1DLH4Q3B": [
  "Cinéma algérien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b52457476e910635b1181230.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7755af707f064a7625288bff.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5cc22d708ce0979e5814053d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a33c4e6dbbe63bea19056993.gif"
 ],
 "folder-5IS5EIVV": [
  "Cinéma argentin",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c5464b3459b9211a9b79191d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7b7b386e2f2707dbd328f1bd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ba417df88b1828fbc086bbb5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6b8cbb2612febbf7bf1838e9.gif"
 ],
 "folder-TRWE0E34": [
  "Cinéma australien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2ada0e31806b697ce6d8f0bc.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/212304086e73683ede116626.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2bdc9d0cbf2117de6f408509.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6a5cd7b1becba188b1275f35.gif"
 ],
 "folder-Z55EA73B": [
  "Cinéma bangladais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/915a76a5ae7828edc3f6ae3e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/df508cc121f4c651de13326f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8c90572766375b78f2ea1857.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c58909a5aee86ccd50d02d53.gif"
 ],
 "folder-2YV5HI8I": [
  "Cinéma belge",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/32cdfef3d70dbe087a782cf8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2b827e872cfd27a053684cf4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bb9269b76ad8596528284a6e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/991f853103751aa351145e76.gif"
 ],
 "folder-VLTMKACY": [
  "Cinéma brésilien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/760af4cc33f6aa0d5b4bd301.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7b21ac366f533d8480466c38.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/22f90685798d785014951e6f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/12e835ffbca620adba2e863f.gif"
 ],
 "folder-BICUTNJY": [
  "Cinéma britannique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5522b0d18dc365fd95b96e87.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/18b80e05dd520c9beeea85c7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f35206d53c2e84c2450efde7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4a73fd9c31684118b43e0a46.gif"
 ],
 "folder-WCOQJ028": [
  "Cinéma canadien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/34cbe5cf72fad2937de9a60f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/29e24da5069e4ae03d0bc8d7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bffcaa4f377841adc333a95f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bbcd5bb57b59eb3e8c595683.gif"
 ],
 "folder-FI6BJN1Z": [
  "Cinéma chilien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c03955ba02de8aa6dffc3169.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2416454ef86914981f67dc4d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d59a993e75ad027cddadf077.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/17799bdf19cdafc198eca9e9.gif"
 ],
 "folder-LHFRZV64": [
  "Cinéma chinois",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/94d0749d6400844db5820184.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/73a3e284f6ef96d84bd8801e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f8f46de13da1e6ce155c99b2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/92a63530bd06cbb9fad2437f.gif"
 ],
 "folder-5069W7D9": [
  "Cinéma colombien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/206ef083a2e753bb639f67c9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6aff00064d8244883a2a15f8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2d861ba43850a763452ffad9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b286f2313aa7d87223779298.gif"
 ],
 "folder-XJ6HNL6G": [
  "Cinéma danois",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e4091e87b05b29634f577c1d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b9df8c3f44a717a7780a6362.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8ec780d7e0320f822f30820d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9e3f047603c4e87bebf984ee.gif"
 ],
 "folder-V9HNQAV1": [
  "Cinéma néerlandais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e039e81f630e9f3317598e2e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/02417526c867cb9ca82e25dd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/43c7ced79be58000ca7c6385.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c94ba5dc4031784e1eb49717.gif"
 ],
 "folder-0ZI700NE": [
  "Cinéma égyptien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/99163cba4f90dfc8624bba04.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6ffa836a196b4f478bdc62ce.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b1b68f222953a370e16ace35.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9071152fa8f8be742c0ba152.gif"
 ],
 "folder-D1NICV2Z": [
  "Cinéma émirati",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3cd3c33b4822281be9f7722e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a8ea91a4f864eae53d44100b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c3a33104360a412254ccd284.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/39c024bb6422efb05547638f.gif"
 ],
 "folder-W2F9SBO8": [
  "Cinéma éthiopien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4d63027fd131c520e2bb2567.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1d2c83c88795895c7895a40d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5af26382e22dd13791d6084b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/303471c5b3a9c43783afbc18.gif"
 ],
 "folder-FVCF354Y": [
  "Cinéma philippin",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4fc384ea38596f6c8aa00c1c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6e158b2b6a4f92d066512766.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/093d49f11e8712cd8fa3f522.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a0d3edede4c75598364ad24f.gif"
 ],
 "folder-5U334FWO": [
  "Cinéma finlandais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7d8f7da3ccaef7c6dfddfa13.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/64c4bb946b66d23ee0bed23f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/15ba4e3655558e738c868685.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/561034feeb40b571d50842ca.gif"
 ],
 "folder-NNKGX3M1": [
  "Cinéma français",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3c96aff81da322e8372ab38a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/400c44eb3ec4b4345a8c279f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/946215d70df7a74f724f5519.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d1e556c32fd73b61e1a05cf9.gif"
 ],
 "folder-V2DRW1HY": [
  "Cinéma allemand",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d7a25541ffad5f6576bc95ba.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cf11b23e64dc884551a534d1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/79f712ff3a5cea2b6cefe90b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e27af05491352d3dfe387e38.gif"
 ],
 "folder-AK9ECCMJ": [
  "Cinéma ghanéen",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bc81107da00e4714ed624206.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ca86a526a7761b339bbdf710.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/50c2c5bd01e0b1dd2d25a8c0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2028561eed1adca6f012bd9d.gif"
 ],
 "folder-X8FT0TBR": [
  "Cinéma grec",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5ee8548edffb2621b253da53.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/60e0e929b8f9633ba2d8e26a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1c7a5b6a141b2d1ce1f18a33.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/720f0253bc25e47c0357c5b1.gif"
 ],
 "folder-369A49J9": [
  "Cinéma de Hong Kong",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ed2794996d20eede5d67fd74.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2657bdfa99e62df109cef5e1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/da0cb39ee8568d79397a4652.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/09c8b492c250dc7229d2190a.gif"
 ],
 "folder-U58KOK24": [
  "Cinéma islandais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/70473fd29eb877c1cc4438bf.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8380ec65b95b7e8357ab64fc.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/384721c688eb84d8a2d64f53.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c313a83ea141df55d07f99fe.gif"
 ],
 "folder-NXN7P4SZ": [
  "Cinéma indien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8bbc6d4d3063776ea6d17540.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ba28e8006d6413b5e2cd4dc2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/51b9b78358d29bc073d0fb36.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4826868c0b0cdd083a431ff0.gif"
 ],
 "folder-UJU5PHHC": [
  "Cinéma indonésien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/87998268d04f3df1d016dfcb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0033e1dad75aaa82433b7a78.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/dd9544df584a37391664eff0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c0cc8dd7f4008abef9c77377.gif"
 ],
 "folder-VBBN438M": [
  "Cinéma irakien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/edc7e1798b74a40c605107e2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b345a631c2e13d9f4d954cb7.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/32ab5a2ab1060a867ecc36e8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3738e85c0cbec776074cb708.gif"
 ],
 "folder-9EYEPU66": [
  "Cinéma irlandais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5703a07df9dc7b2b401482de.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/255a19e107186ac3f113ce89.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2f6cc170992c7246360d3b96.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1e3cb1ec5efd2430993b1e8c.gif"
 ],
 "folder-2DT7DVAT": [
  "Cinéma israélien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f9446735fbf876d4ea026a9c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fd6075d9aea8fce1dab53aef.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2ffc9e8de3bde6a405b4e26d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/88fd85ce3a9e33996afd7e36.gif"
 ],
 "folder-2LNN2T93": [
  "Cinéma italien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f8e9cde5bbc6a1909f6f76be.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ddacec7e997125516f6ce2de.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/24a868d5cdaa5cab29ad8bf2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0cc5d1e61973d75e49a3adc3.gif"
 ],
 "folder-JLYZGV7Z": [
  "Cinéma japonais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/92302b26b6de28f8579d5306.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ce0772333d7468067ab145fd.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/197347085b03efb819259b1e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/41f86a6c79e257491c0ba100.gif"
 ],
 "folder-BPH7ACF1": [
  "Cinéma jordanien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/68196263f37e09cc5e8f9c79.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d305a09c9597c8e80231e6b1.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/84986784bb56511dc1050cd3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/895a32a069b4955e51d7edc2.gif"
 ],
 "folder-U4QLYE75": [
  "Cinéma kenyan",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/65341d3cc4373d6cf45e08ee.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7831d8b6cdbd616a0ab26080.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/67773b39639c7d2628d23bad.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/faa31c370b888c79f510b5b1.gif"
 ],
 "folder-2VP221Y7": [
  "Cinéma coréen",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/75112cb09356bf14b74dc003.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6c1c78162f119a142e354f27.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ae72f60f2603896e577168a0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/37cfe05bb19cb9d147d9711b.gif"
 ],
 "folder-DWVPX66N": [
  "Cinéma libanais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/28db79b8dbba27583f92db7a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b56d1642f8f9920cb8b1ed15.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/031677a4f537c27f1c743a78.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/9bf8851adb8c47095ca08f72.gif"
 ],
 "folder-F4SMGZBV": [
  "Cinéma mexicain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/14547c7de0d7ee6ab7dd5ab6.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e83ff8b84078fddf69b9e73d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e32abb970acdd1c8b5d5fcd8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d8417049f4b4593a9c7a1abf.gif"
 ],
 "folder-F5XQ4UP6": [
  "Cinéma marocain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0f065763fdedf58772a63ce0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cf76dee2c430d4b60eb165ef.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4c965b0c253b8ba0659ca3dc.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/32b29b0b33bfb34a956178fb.gif"
 ],
 "folder-MH8C4JIK": [
  "Cinéma népalais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/976b45cba1f8391b64bf97c0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/54b0c40a7bcc0efc62c84463.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e7ee76115965a208e41db7a5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/722ae42d0637e23c0ab0edb5.gif"
 ],
 "folder-0J1SF1P8": [
  "Cinéma nigérian",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/00abddebf666bef60418c3ed.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/550f80c88cf522d5ef39289c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/db7475ad67180a63b24c0b41.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0e60a6295f165f2377cfd74f.gif"
 ],
 "folder-TT3MZNJE": [
  "Cinéma norvégien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f60360c797d03f801c6bac48.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fcaed697e25f78b77c5d1159.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/82f90656c6d17678db665f36.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e32ec5e1fcc8428b446def18.gif"
 ],
 "folder-OBIM1CC7": [
  "Cinéma pakistanais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d261f01b0a89ba7f484bacc8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cca22e6c4da3354c6c5d611d.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/67bcb6927f140a990e624c46.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0c19830ccc49314b55afad7f.gif"
 ],
 "folder-Z4R165P4": [
  "Cinéma persan",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/241197ea71b54676319c897f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e2a89c1220bea7e8222794ab.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/54680c5d0b11464382a4622b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/266c0b1fbb42f0c4722c3e84.gif"
 ],
 "folder-RESMLEJZ": [
  "Cinéma polonais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b3d9b4c74a785f4cbe11c042.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c92172714016342776f09a76.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c00b8cab1ab706baab982ba9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8584f009280c55c50371efbb.gif"
 ],
 "folder-YGB4RL7Z": [
  "Cinéma portugais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bed9961ce19c654914f9f6c4.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ad869b70a6dfd476ab91eb8f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b68874fd65479fb0f52f9ab1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e46c61fc0e9600717351a3b8.gif"
 ],
 "folder-O96IIZVM": [
  "Cinéma russe",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3cfd3bde8bc65f9358ba568e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bdbbd34dc444f5cb257ecb4b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/72732b9f67a948d84920d4cb.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5da0005c668f485fe82bb7a7.gif"
 ],
 "folder-ZP0ZUNHA": [
  "Cinéma saoudien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b63cfa03d70286cc2c4433c0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a1f70c1f27bfa0e0fa91ffc9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5ace027bc20a445fe69a0f8f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/699795075f0464a0c8be26cf.gif"
 ],
 "folder-34G8YHUB": [
  "Cinéma sénégalais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/287e93060c5859b411f1fc91.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b55499924264c4a87aca5605.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/30f6542e811e165ed74228c5.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/eb5ec4a0f23348be4afb4b15.gif"
 ],
 "folder-8XVOQGAJ": [
  "Cinéma sud-africain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/509cb1cc3b3b66990e094bea.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0b23bc0b0372c3bab87fa93e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b748ce39eb5caa661b71ff17.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0ff3870a89ac058a7c2cfef8.gif"
 ],
 "folder-HCVIGJF9": [
  "Cinéma espagnol",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3e4c2de4429b7fe7bc350791.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/be81ed48fcbefc6dbdc2254a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7ca5ec8bca15d619e36d12b2.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/314d9317749d8897f8e99ca3.gif"
 ],
 "folder-KFJI7SS7": [
  "Cinéma sri lankais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8c0df7783a64ef1d17387f02.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/eca653f156ee900a9eddffef.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/036f8a0a5a45d78bef10444f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/853b77085f6ebf73e09ce4fe.gif"
 ],
 "folder-MV0AT0KN": [
  "Cinéma suédois",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e017c8fb09c92a8f0bbad2ad.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/66907f52008c50f7e61a61f4.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ad82a4651ca01589d40ed224.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a269dde098c5ca65826a3689.gif"
 ],
 "folder-CNVEC5EE": [
  "Cinéma taïwanais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/288c2773a07dec6703422b64.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bd550025fd5abc416b907521.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1e9d71eb99276236c252ea9a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d7d64511eaf2edf53e9561ba.gif"
 ],
 "folder-Y0KO0JXK": [
  "Cinéma thaïlandais",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8a03a1467353057fa6cde9c7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a2fe4afe3c9ed7d2bb5b95db.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d9edad4dee8c1dd41da3e7ee.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/053c388cfcc73c314533ccba.gif"
 ],
 "folder-ZFQ2TA63": [
  "Cinéma tunisien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c9503771610ad8f7ca9a626e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/20c555c6b705c95c9f0b8ca5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5294f6e5ff1d729b997c7a6c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/997e22ffbffd1c494ed6e109.gif"
 ],
 "folder-E66OMB1T": [
  "Cinéma turc",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5ddcb6fa6f8db90d5893cf15.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e8cc5933a4d1fd2131b1dfaa.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e702b59989b74ac7f1cad88d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5c2f42eb7bc7584ee51ebdeb.gif"
 ],
 "folder-CHLCSAJ1": [
  "Cinéma américain",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/cdfe79a2b415e803305cb278.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a4f469710a9b2a302845ea87.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3371e8fd44b40a425914628b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0e97f5f0f615eb81440e3c3d.gif"
 ],
 "folder-10NNKWPU": [
  "Cinéma vietnamien",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0898c942e696f3611052ca48.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/06dd2596b98faa67e9e7d8f6.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f7c43edfe181a0c6bfb356b4.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/732ee6761630958bac9bec79.gif"
 ],
 "folder-9RSYJL73": [
  "Découvrir les contenus familiaux",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e528f60b2f1d94c8395f3aa1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2a21a5c1cf68c98fe15ca236.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2eaeee6f8b3b63658252bdf1.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5a38926d490055b6f1f0fa87.gif"
 ],
 "folder-9L1UCO4Y": [
  "Les studios d'animation à l'honneur",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d6b08b54615f7a1c9f917802.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/54d436630a78ace970e2210b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/53fb3f5967a38f559a14d01f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0970250c7c0c5c31d353b846.gif"
 ],
 "folder-3DCDF32B": [
  "Soirée cinéma en famille",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/46156aefe55b777aa2d369a3.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0eb7f95620eafe7c9c3c0aad.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/11d2d5650b1df188c9df5304.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f133dea240e3be90072a7cd4.gif"
 ],
 "folder-N8CJYFAA": [
  "Dessins animés cultes du samedi matin",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/06fe9c768373e6b353527c4b.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0ba432a434ecd4b39b9b0ef9.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2c2906aa4d8c442e734d5b9f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bfab3833a213b13d37d2f916.gif"
 ],
 "folder-IK22D8R8": [
  "Pour les tout-petits et les enfants d'âge préscolaire",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/dff4ce3dde95529646944f8d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/99a5546eb29d86b3d4e3455b.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d6c0971db0d7bcad1cc7575c.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/06d66b34c1dd0cb0af2c5dcd.gif"
 ],
 "folder-9EGSPU2W": [
  "Disney Channel et séries familiales",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fe09ee147586fc2a7afaf8ac.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0bd7e4c6ae9ba82e9ae78324.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/209aa624ac1c4f7d4a3c8c06.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0185271a3170bf081f405939.gif"
 ],
 "folder-W52X6SMF": [
  "Douceur et réconfort",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a76463a3fd68e69caf6b6005.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/89d6b6afd2af91f8371b850f.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7d51e28c60603710677a89bd.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f04050d35715a9ebd9495bfd.gif"
 ],
 "folder-7TSDBZYI": [
  "Univers déroutants",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/72c64402af1179c0a1704803.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6c43c5a8f3bf7ab7b57bc222.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/be105daad74ebb23c6f8bec9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/541a0b028f4dd7f0652080bd.gif"
 ],
 "folder-S21P049B": [
  "Montées d'adrénaline",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c59d992ea068060404415134.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d977e24151c96fabe1a7bf8c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ca6b2117b48ef1df9232ef13.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/2050fee2cae04861d41c5cf0.gif"
 ],
 "folder-070BQVHR": [
  "Grandiose et épique",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c0a8826022b373dd41002c59.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3a47b6fd96855c29cc6c92bc.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/37be43fdc7d412aa69d4dc33.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c24e8a04d6430602710ca6e0.gif"
 ],
 "folder-7AXTM9QX": [
  "Bonne humeur et optimisme",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bc48cee0a315fc6bd138d817.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0bf29cfedc8f5297fcc84e9c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d9a415df0f49971018e18595.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/a784c4443dcc0b7bf6efba8b.gif"
 ],
 "folder-RSVZ5OM5": [
  "Tension qui monte lentement",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/faffb75e31c3dd75c0330d68.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/877767854fc258a801f46d4a.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/374a1cbb96fa3f8b04e84301.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/507b3e6e5141e5796f1ce48a.gif"
 ],
 "folder-SJGV86EH": [
  "Histoires poignantes",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/8fc9918b27910699145b8290.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/707161c91091ffdf6f2b6710.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c1f94668569add5b3deec383.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fd45ab3af6e0b829e4d2a0d2.gif"
 ],
 "folder-VRAANHHD": [
  "Ambiances des années 1980 et 1990",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/97d92ff827836475f40f2308.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/da4cfc522f1e5fd0bb0e8737.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/79557fa84683f8349dac4d4f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b52cafbd1bea48aad727c7aa.gif"
 ],
 "folder-M50463BF": [
  "Sombre et réaliste",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/17e0eef7b129e7940b8f39fa.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/aa9e319e622a693462edc680.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3d8ca1c357805e1ae6869fe4.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0949061730367cacd964429c.gif"
 ],
 "folder-79A8YOOM": [
  "Frissons et épouvante",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f467cb7cf8562d916f9019a0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/49ce0550db9b54a3adf853ee.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0d1e1b40f3ea4c68f626571d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fe402b1f95778a266d3b78ac.gif"
 ],
 "folder-WZOQKARY": [
  "Découvrir la télé-réalité",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6ba79c80f53b99cd2a28e4d9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3220a6eb4343dfe13be0d022.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6a62c7b1cc76050eb190e7ae.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/51977195bf613d511fbe5d41.gif"
 ],
 "folder-LEL50ZXT": [
  "Compétitions extrêmes et survie",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3642c2ae8b6267e27c16fd25.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/95f2c7c74403c0e984cbc42e.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ece1ded3896a401bd08d0c5d.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fb28304d62860f7e1bb7e233.gif"
 ],
 "folder-KW5T2ZOD": [
  "Conflits, rencontres et relations",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7a2ab2fb84a4f57fcfd9ece0.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/62521a2aa3efb69e1239e7d2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b9a42813d89f29662e47368e.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4bc48f108b9271f4efea6eda.gif"
 ],
 "folder-JNY5J1DM": [
  "Compétitions culinaires et émissions de cuisine",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/16c80370fc6022b3136cffa6.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/3f8ca19d1d6a68df0940ec43.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d026b04879864a5968f2694a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5b2f231bab1405ca36455a5f.gif"
 ],
 "folder-PO82L89F": [
  "Immobilier, rénovation et relooking",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/220a8f3ded6eb92e14b9c9db.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/6e4b45517402dc6d0b4c0756.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d4ce0dbf4382b76d31cee698.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7813c6d9f254d5c2f4823b07.gif"
 ],
 "folder-OJDG0AL6": [
  "Jeux télévisés, talents et culture générale",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/1f81ee3b026f5ef860184c0a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/57bd7c1a7fb28c6cddd67493.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0ba22d842bf8d62e8a5d8183.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/e3c9405e6c2070b459b8e6ef.gif"
 ],
 "folder-SPOTHEAD": [
  "La tête d'affiche",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/634dc1078f4870796b51db68.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bed5412133399c9d2fafe42c.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c643d725f72a3fb34a1f91e8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0f11120f65a6029197c92258.png"
 ],
 "folder-SPOTVISI": [
  "Le visionnaire",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/fd239333a7f30721577d5510.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/dc7ca533e5374c3ffdafe4e8.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/7b37378e1ef5f33ce350b4f8.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0ef32d956ad7cc1be01617e6.png"
 ],
 "folder-SPOTPOWE": [
  "Le studio incontournable",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b18c987e2cecf990e1037742.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/35a278577ed7742a2cbc7894.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4b4d716c607f569cdcceb434.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/28db0abe6d41844df2a52b86.png"
 ],
 "folder-SPOTSAGA": [
  "La saga",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/83da513338ab2197abc89b92.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c1ccbbb687248267807ef3e5.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/0567088ee67686e6e0edb685.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/5f0a9e0da8aa9692d1873e0d.png"
 ],
 "folder-SPOTPULS": [
  "Au cœur de la culture",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/c3f78d199f6ecc41b215bd60.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/ea948dba1bfca62ddb7f0291.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/db655afb7ea385e28439d6b9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/f6172b40ee2c69c23934f781.png"
 ],
 "folder-SPOTPRES": [
  "Le cinéma de prestige",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/83a7bdc57c2550eb73ed495a.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/d9241878eed955eaf26d37f2.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/70a09af34c2ca2e46f16e5ca.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/4124a3ff8efef2936abe1796.png"
 ],
 "folder-SPOTLEGE": [
  "La légende vivante",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/82f726ba7c7e0efe16d2806f.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/bcd2eec4eaccf95d69bb88bc.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/883b69a50391ce4eb81c77d9.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/676a02cacd1a8c4486b29d4b.png"
 ],
 "folder-SPOTRETR": [
  "Nostalgie rétro",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/11b8d93f88ddacb0db388cce.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/efc7051a29d1deae56a99374.jpg",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/707b257dddddda521dbf42e7.png",
  "https://ma-art-images-static.mailpromahe.workers.dev/media/raw.githubusercontent.com/b8d858d55782fb35ffc1b8ce.png"
 ]
});
  const clean=v=>typeof v==="string"&&v.trim()?v.trim():null;
  function localizeFolder(folder){
    if(!folder||!Object.hasOwn(stock,folder.id))return folder;
    const [title,cover,backdrop,logo,gif]=stock[folder.id];
    // Match all original assets, not just the ID. An explicit Studio choice wins.
    if(folder.title!==title||clean(folder.coverImageUrl)!==cover||
      clean(folder.heroBackdropUrl)!==backdrop||clean(folder.titleLogoUrl)!==logo||
      clean(folder.focusGifUrl)!==gif)return folder;
    return {...folder,coverImageUrl:backdrop,titleLogoUrl:null,hideTitle:false,
      focusGifEnabled:false,localizedArtwork:true};
  }
  function apply(collections){
    return collections.map(c=>({...c,folders:(c.folders||[]).map(localizeFolder)}));
  }
  return Object.freeze({apply,localizeFolder});
});
