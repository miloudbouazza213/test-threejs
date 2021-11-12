 // import
//  import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.121.1/build/three.module.js";
//  import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.121.1/examples/jsm/loaders/GLTFLoader.js";
// //  import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.121.1/examples/jsm/controls/OrbitControls.js";
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

 //scene
 const scene = new THREE.Scene(); // scene vide
 scene.background = new THREE.Color(0xcecece);


 // renderer
 const canvas = document.getElementById("visu")
 const w = canvas.offsetWidth
 const h = canvas.offsetHeight
 const renderer = new THREE.WebGLRenderer({canvas:canvas});
 renderer.setSize(w, h);


 //camera
 const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
 //fonction de controles
 const controls = new OrbitControls(camera, renderer.domElement);


 //helper
 const axesHelper = new THREE.AxesHelper(5);

 //objet 3D
 let obj = null;

 function animate() {
     requestAnimationFrame(animate);
     renderer.render(scene, camera);
 }

 animate();


 //fonction de chargement modele gltf
 const loader = new GLTFLoader();

 function recupererModele(gltf) {
     //console.log(gltf)
    let modele = gltf.scene
     scene.add(modele);

     // box de delimitation de l'object (bounding box)
     const box = new THREE.Box3().setFromObject(modele);
     
     //helper pour visualiser la box de delimitation de l'obj
     const boxhelp = new THREE.BoxHelper(modele, 0xffff00);
     scene.add(boxhelp);

     const size = box.getSize();
     const center = box.getCenter();

     //prend la plus grande valeur de la taille de box et reposition de la camera sur z pour voir tt l'obj
     let cameraZ = Math.max(size.x, size.y, size.z);;
     camera.position.z = center.z + cameraZ;

     // console.log("box:" + box)
     // console.log("size:", size.x, size.y, size.z)
     // console.log("center:", center.x, center.y, center.z)
     // console.log(camera.position.z)
    return modele

 }
 function gltf_xhr(xhr) {
     console.log(xhr.loaded / xhr.total * 100) // % chargement du modele
 }
 function gltf_error(error) {

     console.error("erreur: " + error);
 }





 //charger modele , scene lumiere :
 function chargerModele(url_modele) {
     
    //efface tout les objet de la scene
     scene.remove.apply(scene, scene.children);
     //reset de controls pour corriger le probleme de postion de camera avec orbitControl
     controls.reset()
     
     //charger modele gltf
    let donnee = null
     loader.load(url_modele, donnee= recupererModele, gltf_xhr, gltf_error);
     console.log("donnee",donnee)
     
     
     //lumiere
     const light = new THREE.HemisphereLight(0xffffff, 0x000000, 15);
     const helper = new THREE.HemisphereLightHelper(light, 5);
     //scene.add(helper);
     scene.add(light)
     scene.add(axesHelper);

 }



 //// bouton pour tester les fonctionnalitées

 // gestion button
 const btn_agrandir = document.getElementById('agrandir');
 const btn_reduire = document.getElementById('reduire');
 const btn_m1 = document.getElementById("m1")
 const btn_m2 = document.getElementById("m2")

 btn_agrandir.addEventListener("click", agrandir)
 btn_reduire.addEventListener("click", reduire)
 btn_m1.addEventListener("click", modele1)
 btn_m2.addEventListener("click", modele2)



 //agradir / reduire

 /**
 * taille de la fenetre
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

let plein_ecran = false ;


window.addEventListener('resize', () =>
{
    if(plein_ecran){
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    }
})

 // fonction btn
 function agrandir() {
     plein_ecran = true
     canvas.style.width = window.innerWidth +"px";
     canvas.style.height = window.innerHeight+"px";

 // Update camera
 camera.aspect = sizes.width / sizes.height
 camera.updateProjectionMatrix()

 // Update renderer
 renderer.setSize(sizes.width, sizes.height)
 renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
 }

 function reduire() {
    plein_ecran = false
     canvas.style.width = "500px";
     canvas.style.height = "500px";
     let w = canvas.offsetWidth
     let h = canvas.offsetHeight
     renderer.setSize(w, h);
     // Update camera
    camera.aspect = w / h
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
 }

 function modele1() {
     chargerModele('steampunk/scene.gltf')
 }
 function modele2() {
     chargerModele('buster_drone/scene.gltf')
 };


