import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { GUI } from 'three/examples/jsm/libs/dat.gui.module'

//scene
const scene = new THREE.Scene(); // scene vide
scene.background = new THREE.Color(0xcecece);


//canvas html
const canvas = document.getElementById("visu")
const w = canvas.offsetWidth
const h = canvas.offsetHeight

// renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas });
renderer.setSize(w, h);


//camera
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
//fonction de controles
const controls = new OrbitControls(camera, renderer.domElement);
//helper
const axesHelper = new THREE.AxesHelper(5);


//lancer l'animation
function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}
animate();


// // gui
// const gui = new GUI()
// const modeleFolder = gui.addFolder('modele');

// //helper
// const helperFolder = gui.addFolder('helper');

// modeleFolder.open();
// helperFolder.open();



//model
let id_modele = null;
let afficher_texture = true;



// progress bar pour le chargement du modele:
const progressBar = document.getElementById('progress-value')

//manager du chargement des ressource
const manager = new THREE.LoadingManager();
//fonction de chargement modele obj
const objLoader = new OBJLoader(manager);
const mtlLoader = new MTLLoader(manager);
//remet la progress bar à 0 qd chargement fini
manager.onLoad = function () {
    console.log('Loading complete!');
    progressBar.style.width = 0;
};

const onProgress = function (xhr) {
    //affiche la progression du chargement: 
    console.log((xhr.loaded / xhr.total * 100) + '%')
    progressBar.style.width = (xhr.loaded / xhr.total * 100) + '%';
}
const onError = function () { };



async function chargerModele(url_obj, url_mtl) {
    //efface tout les objet de la scene
    scene.remove.apply(scene, scene.children);
    //reset de controls pour corriger le probleme de postion de camera avec orbitControl
    controls.reset()

    //charger modele obj

    const materials = await mtlLoader.loadAsync(url_mtl);

    const modele = await objLoader.setMaterials(materials).loadAsync(url_obj,
        function (pe) {
            //affiche la progression du chargement:
            console.log((pe.loaded / pe.total * 100) + '%')
            progressBar.style.width = (pe.loaded / pe.total * 100) + '%';
        })



    scene.add(modele);
    id_modele = modele.id;
    console.log("donnee modele", modele)

    // modele.geometry.center();
    // box de delimitation de l'object (bounding box)
    const box = new THREE.Box3().setFromObject(modele);

    //helper pour visualiser la box de delimitation de l'obj
    const boxhelp = new THREE.BoxHelper(modele, 0xffff00);
    scene.add(boxhelp);

    const size = box.getSize();
    const center = box.getCenter();


    //prend la plus grande valeur de la taille de box et reposition de la camera sur z pour voir tt l'obj
    let cameraZ = Math.max(size.x, size.y, size.z);;

    //reposition de la camera
    camera.position.x = center.x
    camera.position.y = center.y
    camera.position.z = cameraZ;

    //repostion du point de controle au centre de l'objet 3D
    controls.target = center

    //remettre la variable de texture sur true
    afficher_texture = true;

    //lumiere
    const light = new THREE.HemisphereLight(0xffffff, 0x000000, 5);
    const helper = new THREE.HemisphereLightHelper(light, 5);
    scene.add(helper);
    scene.add(light)
    scene.add(axesHelper);


    // helperFolder.add(boxhelp,'visible')
    // helperFolder.add(axesHelper,'visible')

}


// affichage ou nom des texture :

//pour fichier obj,mtl
function afficherMasquerTexture() {
    //recuperer l'objet 3d de la scene (id = 0 ) car premier objet ajouté dasn la scene
    let modele_sur_scene = scene.getObjectById(id_modele, true);
    console.log(modele_sur_scene)
    if (modele_sur_scene) {
        modele_sur_scene.traverse(function (child) {
            if (child.isMesh) {
                child.material.forEach(
                    //(material) => material.wireframe = afficher_texture 
                    (material) => material.dispose()
                )
            }
        })
        afficher_texture = !afficher_texture
    }
}


//pour fichier gltf:






//// bouton pour tester les fonctionnalitées

// gestion button
// const btn_taille_visu = document.getElementById('taille-visu');
const btn_m1 = document.getElementById("m1")
const btn_m2 = document.getElementById("m2")
const btn_texture = document.getElementById("texture")
const btn_plein_ecran = document.getElementById("plein-ecran")

// btn_taille_visu.addEventListener("click", AgrandirReduire)
btn_m1.addEventListener("click", modele1)
btn_m2.addEventListener("click", modele2)
btn_texture.addEventListener("click", afficherMasquerTexture)
btn_plein_ecran.addEventListener("click", toggleFullScreen)







/**
* taille de la fenetre
*/
//agradir / reduire

// let plein_ecran = false;

let new_h, new_w = 0;

// window.addEventListener('resize', () => {
//     if (plein_ecran) {
//         // Update sizes
//         new_w = window.innerWidth
//         new_h = window.innerHeight
//         canvas.style.width = new_w + "px";
//         canvas.style.height = new_h + "px";
//         // Update camera
//         camera.aspect = new_w / new_h
//         camera.updateProjectionMatrix()
//         // Update renderer
//         renderer.setSize(new_w, new_h)
//         renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
//     }
// })

// fonction btn
// function AgrandirReduire() {

//     if (plein_ecran) {
//         new_w = 500
//         new_h = 500
//     }
//     else {
//         new_w = window.innerWidth;
//         new_h = window.innerHeight;
//     }
//     canvas.style.width = new_w + "px";
//     canvas.style.height = new_h + "px";
//     // Update camera
//     camera.aspect = new_w / new_h
//     camera.updateProjectionMatrix()
//     // Update renderer
//     renderer.setSize(new_w, new_h)
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
//     plein_ecran = !plein_ecran
// }

//function pour le bouton plein ecran : demande a mettre/quitter plein ecran 
function toggleFullScreen() {
    if (document.fullscreenElement) {
        document.exitFullscreen();
    } else {
        document.documentElement.requestFullscreen();
    }

}

//redimentionnement quand on entre ou sort du plein ecran
document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) {
        //entré en plein ecran
        console.log('Page has entered fullscreen mode');
        new_w = window.screen.width;
        new_h = window.screen.height;
    }
    else {
        //sorti du plein ecran 
        console.log('Page has exited fullscreen mode');
        new_w = w
        new_h = h
    }
    canvas.style.width = new_w + "px";
    canvas.style.height = new_h + "px";
    // Update l'aspect de la camera
    camera.aspect = new_w / new_h
    camera.updateProjectionMatrix()
    // Update la taille du renderer
    renderer.setSize(new_w, new_h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
}
);

function modele1() {
    chargerModele('Coquillage/Coquillage01_Haut_Debout_03.obj','Coquillage/Coquillage01_Haut_Debout_03.mtl').catch(error => {
        console.error(error);
    });



}
function modele2() {
    chargerModele('Canard-Tiled/Canard.obj', 'Canard-Tiled/Canard.mtl').catch(error => {
        console.error(error);
    });

};


