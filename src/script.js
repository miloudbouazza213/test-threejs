/** ------------------INFORMATIONS-------------------------- 
 * description: script permettant de visualiser des objet 3d dans
 * un canvas en utilisant Three JS
 * indication :  retirer les helper utiles que pour le developpement
 * si questions ou problemes s'adresser à Miloud BOUAZZA
 */


/**
 * ------------------ IMPORT -------------------
 */


import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
//si client choisi des fichier 3d en gltf (recommandé)
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
//si il choisi des fichier 3d en .obj, .mtl
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'

//affiche une barre lateral qui peut etre utile pour le developpement
// ou a travailler pour afficher des fonctions de visualisation
import { color, GUI } from 'three/examples/jsm/libs/dat.gui.module'



/**
 * ------------------ VARIABLES -------------------
 */

// scene
const scene = new THREE.Scene(); // scene three js vide
scene.background = new THREE.Color(0xcecece);

// canvas html
const canvas = document.getElementById("visu")
const w = canvas.offsetWidth
const h = canvas.offsetHeight

// progress bar pour le chargement du modele:
const progressBar = document.getElementById('progress-value')

// renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas });
renderer.setSize(w, h);

// camera
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);

// fonction de controles (permet de bouger autour de l'objet)
const controls = new OrbitControls(camera, renderer.domElement);

// helper
const axesHelper = new THREE.AxesHelper(5);


/**
 * ------------------ LANCE l'animation ( la visualisation ) -------------------
 */
function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}
animate();


// // gui
const gui = new GUI()


// dossier gui
const modeleFolder = gui.addFolder('modele');
const helperFolder = gui.addFolder('helper');

modeleFolder.open();
helperFolder.open();



// utile pour modele 3D
let id_modele = null;
let afficher_texture = true;



/**
 * ------------------ CHARGEMENT DES RESSOURCES DU MODELE 3D -------------------
 */

//manager du chargement des ressource
const manager = new THREE.LoadingManager();

//qd chargement fini 
manager.onLoad = function () {
    console.log('Loading complete!');
    //remet la progress bar à 0 qd chargement fini
    progressBar.style.width = 0;
};

const onProgress = function (xhr) {
    //affiche la progression du chargement: 
    console.log((xhr.loaded / xhr.total * 100) + '%')
    progressBar.style.width = (xhr.loaded / xhr.total * 100) + '%';
}
// en cas d'erreur de chargement 
const onError = function () { };


//fonction de chargement modele obj / mtl
const objLoader = new OBJLoader(manager);
const mtlLoader = new MTLLoader(manager);

async function chargerModeleOBJ(url_obj, url_mtl) {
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
    scene.add(light)
    scene.add(helper);
    scene.add(axesHelper);

    //pour la barre gui
    // helperFolder.add(boxhelp,'visible')
    // helperFolder.add(axesHelper,'visible')

}

/**POUR GLTF */

const loader = new GLTFLoader(manager);

async function chargerModeleGLTF(url_modele) {
    //efface tout les objet de la scene
    scene.remove.apply(scene, scene.children);
    //reset de controls pour corriger le probleme de postion de camera avec orbitControl
    controls.reset()

    //charger modele gltf

    //version 2
    const donnee_modele = await loader.loadAsync(url_modele,
        function (pe) {
            //affiche la progression du chargement:
            console.log((pe.loaded / pe.total * 100) + '%')
            progressBar.style.width = (pe.loaded / pe.total * 100) + '%';
        })


    const modele = donnee_modele.scene;
    id_modele = modele.id;


    scene.add(modele);
    console.log("donnee modele", modele)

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
    const light = new THREE.HemisphereLight(0xffffff, 0x000000, 15);
    const helper = new THREE.HemisphereLightHelper(light, 5);
    //scene.add(helper);
    scene.add(light)
    scene.add(axesHelper);


    helperFolder.add(boxhelp, 'visible')
    helperFolder.add(axesHelper, 'visible')


}



/** 
 * ---------------- FONCTION LIEE AU BOUTON HTML---------------------
 */


// affichage ou non des texture :

//pour fichier obj,mtl
function afficherMasquerTextureOBJ() {

    let modele_sur_scene = scene.getObjectById(id_modele, true);

    console.log(modele_sur_scene)
    if (modele_sur_scene) {
        modele_sur_scene.traverse(function (child) {
            if (child.isMesh) {
                child.material.forEach(
                    (material) => material.wireframe = afficher_texture
                )
            }
        })
        afficher_texture = !afficher_texture
    }
}


//pour fichier gltf

// affichage ou non des texture :
// v1 affichage en wireframe
// function afficherMasquerTextureGLTF() {
//     let modele_sur_scene = scene.getObjectById(id_modele, true);
//     if (modele_sur_scene) {
//         modele_sur_scene.traverse(function (child) {
//             if (child.isMesh) {
//                 child.material.wireframe = afficher_texture
//             }
//         })
//         afficher_texture = !afficher_texture

//     }
// }

// version 2

// material à mettre a la place de la texture (à paramettrer car mauvaise visibilité)
let standard = new THREE.MeshStandardMaterial({ color: 'white' })
// dictionnaire pour stocker les texture de l'objet et pouvoir les remettre
let modele_materials = new Map();
let test = false;

function afficherMasquerTextureGLTF() {

    let modele_sur_scene = scene.getObjectById(id_modele, true);


    if (modele_sur_scene && test == false) {
        //parcourir toute l'arboressence pour trouver les enfant de type mesh 
        // contenant les texture et sauvegarder la texture avant de la retirer
        modele_materials.clear()

        modele_sur_scene.traverse(function (child) {
            if (child.isMesh) {
                modele_materials.set(child.id, child.material)
                child.material = standard

            }
        })

    }


    if (modele_sur_scene && test == true) {

        modele_sur_scene.traverse(function (child) {
            if (child.isMesh) {
                //remettre la texture sauvegardé
                child.material = modele_materials.get(child.id)
            }
        })

    }
    
    test = !test
    console.log(modele_materials)
    
}

/**
 * Fonction de redimentionnement dynamique si on utilise une autre façon
 * d'afficher le visualisateur par la suite sinon retirer du code
 */

// let plein_ecran = false;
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

let new_h, new_w = 0;

//redimentionnement qd on demande par bouton ou raccourci clavier
// a entrer/sortir du mode plein ecran
document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) {
        //entré en plein ecran
        console.log('Page has entered fullscreen mode');
        new_w = window.screen.width;
        new_h = window.screen.height;
    }
    else {
        //sorti du plein ecran remettre les dimention au canvas de base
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
btn_texture.addEventListener("click", afficherMasquerTextureGLTF)
btn_plein_ecran.addEventListener("click", toggleFullScreen)



function modele1() {
    chargerModeleGLTF('steampunk/scene.gltf').catch(error => {
        console.error(error);
    });

}


function modele2() {
    chargerModeleGLTF('porche/scene.gltf').catch(error => {
        console.error(error);
    });

};


//test :
chargerModeleGLTF('steampunk/scene.gltf').catch(error => {
    console.error(error);
});
