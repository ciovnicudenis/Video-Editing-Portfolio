// ==========================================      three.js      ==========================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/loaders/DRACOLoader.js';
import { HDRLoader } from 'https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/loaders/HDRLoader.js';

// loading
const loadingManager = new THREE.LoadingManager();

// runs when all models and textures are fully loaded
loadingManager.onLoad = function() {
    const loadingScreen = document.getElementById('loading-screen');

    loadingScreen.classList.add('fade-out');

    setTimeout(() => {
        loadingScreen.remove();
    }, 1000);
};

// scene setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xe6f0e6, 0.02);
const canvas = document.getElementById('experience-canvas');
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
};

// creating the renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize( sizes.width, sizes.height );
renderer.setPixelRatio( Math.min(window.devicePixelRatio, 2) );
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// setting the background of the scene
const hdrLoader = new HDRLoader(loadingManager);
hdrLoader.load('assets/citrus_orchard_road_puresky_4k.hdr', function(hdr) {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = hdr;
    scene.environment = hdr; 
    scene.backgroundBlurriness = 0.1;
});

// initializing DRACOLoader
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/libs/draco/');

const loader = new GLTFLoader(loadingManager);
loader.setDRACOLoader(dracoLoader); // link it to the GLTFLoader

// loading the 3d model
loader.load( 
    './assets/3dlogo.glb', 
    function ( glb ) { 
        //console.log(glb.scene.children[0].name);
        glb.scene.rotateY(Math.PI / 2); // rotating the model to face the camera
        glb.scene.rotateX(Math.PI * 2);
        glb.scene.rotateZ(6); 

        scene.add( glb.scene ); 
    }, 
    undefined, 
    function ( error ) { console.error( error ); } 
);

// adding particles to the scene
const particleGeometry = new THREE.BufferGeometry();
const particleCount = 500;
const posArray = new Float32Array(particleCount * 3);

for(let i = 0; i < particleCount * 3; i++) 
    posArray[i] = (Math.random() - 0.5) * 10; // spreading the particles thru the scene 

particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particleMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particlesMesh);

// adding light
// directional light
const color = 0xfff0dd;
const intensity = 4;
const directionalLight = new THREE.DirectionalLight(color, intensity);
directionalLight.position.set(5, 10, 5);
directionalLight.target.position.set(0, 0, 0);
directionalLight.castShadow = true;
scene.add(directionalLight);
scene.add(directionalLight.target);

// hemisphere light
const skyColor = 0x66b2ff;  // deep blue sky color
const groundColor = 0x254e2a; // deep forest green color
const hemiIntensity = 0.5; 
const hemisphereLight = new THREE.HemisphereLight(skyColor, groundColor, hemiIntensity);
scene.add(hemisphereLight);

// creating the camera
const camera = new THREE.PerspectiveCamera( 75, sizes.width / sizes.height, 0.1, 1000 ); 

// creating the controls
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', function(e) {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});


// i got the geometry like all the dots forming my mesh and materials, etc forming
const geometry = new THREE.BoxGeometry( 1, 1, 1 );
const material = new THREE.MeshBasicMaterial( { color: 0x00ff00 } );

camera.position.z = 1; // moving the camera away from the cube so we can see it

function handleResize() { // calling this function whenever the window is resized
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    //console.log("resizing");
    renderer.setSize( sizes.width, sizes.height );
    renderer.setPixelRatio( Math.min(window.devicePixelRatio, 2) );
}

window.addEventListener( 'resize', handleResize );

function animate( time ) { // little animation for our cube :)
    //console.log("animating");
    particlesMesh.rotation.y += 0.001;
    particlesMesh.position.y += 0.0005;

    // camera following mouse movement
    const movementRange = 1;
    const targetX = mouseX * movementRange;
    const targetY = mouseY * movementRange;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render( scene, camera );
}
renderer.setAnimationLoop( animate );


// ==========================================      clouds      ==========================================
// im getting every element from the list of links in the html header and storing them 
const navLinks = document.querySelectorAll('.header ul li a');

// every link has a text, something like a unordered_map<string, string> in c++
const sectionContent = {
    'About': '<span class="highlight">STRGZN</span> (stargazing) is my <span class="highlight">VFX journal</span> that I started three years ago while trying to replace my addiction to video games. After a long journey trying to find my style I settled on creating <span class="highlight">3D environments using 2D assets</span> and combine that with various effects to create a <span class="highlight">unique experience</span>.',
    'Skills': 'I have been using <span class="highlight">Adobe After Effects</span> for four years and <span class="highlight">Blender</span> for almost a year.',
    'Contact': 'You can reach out to me via email at <a href="mailto:00strgzn@gmail.com">00strgzn@gmail.com</a> or on <a href="https://instagram.com/00strgzn" target="_blank" rel="noopener noreferrer">Instagram</a>. I am always open to collaborations and new opportunities.<br><br>You can also find me on <a href="https://www.youtube.com/@00strgzn" target="_blank" rel="noopener noreferrer">Youtube</a> | <a href="https://tiktok.com/@00strgzn" target="_blank" rel="noopener noreferrer">Tiktok</a>.<br>Check out my editing packs/project files on <a href="https://payhip.com/strgzn/" target="_blank" rel="noopener noreferrer">Payhip</a>.',
};

// i need this variable to see if a cloud is on my screen already and if yes which one
let currentCloud = null;

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const targetHref = link.getAttribute('href');

        // the logo, making the clouds disappear
        if (targetHref === '#home') {
            if (currentCloud) {
                // slide cloud to the left
                currentCloud.classList.remove('in-center');
                currentCloud.classList.add('out-left');
                
                // im removing the element after the animation is done
                const cloudToRemove = currentCloud;
                setTimeout(() => {
                    if (cloudToRemove) cloudToRemove.remove();
                }, 700);
                
                // set the current cloud to null so ik that there s no cloud 
                currentCloud = null; 
            }
            return;
        }

        // the text boxes
        e.preventDefault(); // prevent the default anchor behavior

        const linkText = link.textContent.trim();
        const newText = sectionContent[linkText] || 'Content coming soon...';

        // if there s a cloud on the screen im sliding it to the left
        if (currentCloud) {
            currentCloud.classList.remove('in-center');
            currentCloud.classList.add('out-left');
            
            const cloudToRemove = currentCloud;
            setTimeout(() => {
                if (cloudToRemove) cloudToRemove.remove();
            }, 700);
        }

        // making a new cloud
        const newCloud = document.createElement('div');
        newCloud.className = 'cloud-box';
        
        // putting the text inside the cloud
                const isProjects = linkText === 'Projects';
        if (isProjects) newCloud.classList.add('projects-box');

        newCloud.innerHTML = `<h3>${linkText}</h3>${isProjects ? renderProjectsBox() : `<p>${newText}</p>`}`;
        loadSpotifyCovers(newCloud);

        newCloud.addEventListener('click', (event) => {
            // switching tabs
            const tabButton = event.target.closest('.project-tab');
            if (tabButton) {
                if (tabButton.classList.contains('active')) return;

                newCloud.querySelectorAll('.project-tab').forEach(button => {
                    const isActive = button === tabButton;
                    button.classList.toggle('active', isActive);
                    button.setAttribute('aria-pressed', isActive);
                });
                newCloud.querySelector('.projects-grid').innerHTML = renderProjects(tabButton.dataset.tab);
                loadSpotifyCovers(newCloud);
                return;
            }

            // swap the thumbnail for the real player when clicked
            const videoButton = event.target.closest('button.project-video');
            if (!videoButton) return;

            const { type, id } = videoButton.dataset;
            const player = document.createElement('iframe');
            player.className = `project-video ${type}`;
            player.src = platforms[type].player(id);
            player.title = videoButton.getAttribute('aria-label');
            player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            player.referrerPolicy = 'strict-origin-when-cross-origin';
            videoButton.replaceWith(player);
        });
        
        // adding the cloud to the html
        document.body.appendChild(newCloud);

        // forcing a reflow to ensure the transition works
        void newCloud.offsetWidth;

        // sliding the cloud to the center of the screen
        newCloud.classList.add('in-center');
        
        // update so ik the current cloud
        currentCloud = newCloud;
    });
});

// ==========================================      music      ==========================================
const LISTENBRAINZ_USER = 'strgzn';
const nowPlayingUrl = `https://api.listenbrainz.org/1/user/${encodeURIComponent(LISTENBRAINZ_USER)}/playing-now`;

let lastTrackUrl = null;
let lastArtUrl = null;

async function getAlbumArt(trackUrl) {
    if (!trackUrl) return null;
    if (trackUrl === lastTrackUrl) return lastArtUrl;

    try {
        const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`);
        if (!response.ok) return null;
        const data = await response.json();
        lastTrackUrl = trackUrl;
        lastArtUrl = data.thumbnail_url ?? null;
        return lastArtUrl;
    } catch {
        return null; // still show the song without a cover
    }
}

async function fetchTrack(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`ListenBrainz error ${response.status}`);
    }
    const data = await response.json();
    return data.payload?.listens?.[0]?.track_metadata ?? null;
}

async function fetchNowPlaying() {
    try {
        const listensUrl = `https://api.listenbrainz.org/1/user/${encodeURIComponent(LISTENBRAINZ_USER)}/listens?count=1`;

        const current = await fetchTrack(nowPlayingUrl);
        const track = current ?? await fetchTrack(listensUrl);

        const statusElement = document.getElementById('track-status');
        const nameElement = document.getElementById('track-name');
        const artElement = document.getElementById('track-art');

        if (!track) {
            statusElement.textContent = 'Spotify Offline';
            nameElement.textContent = 'Not listening right now';
            artElement.style.display = 'none';
            return;
        }

        statusElement.textContent = current ? 'Listening to Spotify' : 'Last played on Spotify';
        const newText = `${track.track_name} - ${track.artist_name}`;
        if (nameElement.textContent !== newText) {
            nameElement.classList.remove('scrolling');
            nameElement.textContent = newText;

            if (nameElement.scrollWidth > nameElement.parentElement.clientWidth) {
                nameElement.classList.add('scrolling');
            }
        }

        const artUrl = await getAlbumArt(track.additional_info?.spotify_id);
        if (artUrl) artElement.src = artUrl;
        artElement.style.display = artUrl ? 'block' : 'none';
    } catch (error) {
        console.error('Error fetching music data:', error);
    }
}

fetchNowPlaying();
setInterval(fetchNowPlaying, 30000);

// ==========================================      vids      ==========================================
// the id is the part after "v=" in the youtube link (or after /shorts/ or youtu.be/)
const projects = {
    'Romanian': [
        { type: 'instagram', id: 'De4ov4tETFi', thumb: './assets/thumbs/alexbittman.jpg', artist: 'Alex Bittman', description: 'Visualizer on loop edited by me for the City of Love Tour - Iași.' },
        { type: 'spotify', id: 'album/3CfNIXJN5F2BmIIng9g2Gm', artist: 'geeko!', description: 'Cover animation on loop edited by me.' },
        { id: '-iOBISlMHAw', artist: 'geeko! feat. ursaru', description: 'Lyric video & song cover art edited by me.' },
        { type: 'tiktok', id: '7629346445279202592', user: 'geekotoogeeked', thumb: './assets/thumbs/geeko-promo.jpg', artist: 'geeko!', description: 'Promo video animation edited by me.' },
        { type: 'tiktok', id: '7678634244792503574', user: 'sadb0i.club', thumb: './assets/thumbs/berechet-promo.jpg', artist: 'sadboi club (for berechet)', description: 'Promo video animation. Edited the second part (when the mountains come up).' },
        { id: 'FjSck1HKERo', artist: 'blt', description: 'Visualizer on loop edited by me.' },
        { id: 'S-6fR2MWHow', artist: '986dxvid feat. NANE', description: 'Visualizer on loop edited by me.' },
        { type: 'tiktok', id: '7633413851941309718', user: 'awgericlives', thumb: './assets/thumbs/awgeric.jpg', artist: 'awgeric', description: 'Stream intro edited by me.' },
        { id: '0My5hpSL2yI', artist: 'awgeric', description: 'Stream intro edited by me.' },
        { id: 'CbHyAc7tH2I', artist: 'HealMyStormy', description: 'Stream intro edited by me.' },
        { type: 'spotify', id: 'track/1AZaBTG1rvJFJ0jz6MZSxr', artist: 'mgpurple', description: 'Cover animation on loop edited by me.' },
        { id: 'p7Y64I28Ki4', artist: 'idontfaceit', description: 'Music video edited by me.' },
        { id: 'TxpADtUw90g', artist: 'idontfaceit', description: 'Music video edited by me.' },
        { id: 'zn2k9lKgjeU', artist: 'idontfaceit feat. ianegkn', description: 'Visualizer on loop edited by me.' },
        { id: 'GS0l-xYbuYs', artist: 'Anxi', description: 'Lyric video edited by me.' },
    ],
    'International': [
        { type: 'instagram', id: 'DdyDjxjImff', thumb: './assets/thumbs/tezzus.jpg', artist: 'Tezzus', description: 'Visualizer on loop edited by me for the Young Thug - New Generation Tour.' },
        { type: 'instagram', id: 'Df5kyaOxX4h', thumb: './assets/thumbs/unitus.jpg', artist: 'Unitus', description: 'Visualizer on loop edited by me for his concert.' },
        { id: 'j_k_OB-UYno', artist: 'sxored', description: 'Music video edited by me (drawings by sxored).' },
        { id: '3PFWbI5bkVM', artist: 'yit', description: 'Custom 3d environments edited by me.' },
        { id: 'X0jxnefixEM', artist: 'orellitsa', description: 'Music video edited by me.' },
    ],
};



// how to open and play a video from each site
const platforms = {
    youtube: {
        name: 'YouTube',
        link: id => `https://www.youtube.com/watch?v=${id}`,
        player: id => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
    },
    tiktok: {
        name: 'TikTok',
        link: (id, user) => `https://www.tiktok.com/@${user}/video/${id}`,
        player: id => `https://www.tiktok.com/player/v1/${id}?autoplay=1`,
    },
    instagram: {
        name: 'Instagram',
        link: id => `https://www.instagram.com/p/${id}/`,
        player: id => `https://www.instagram.com/p/${id}/embed/`,
    },
    spotify: {
        name: 'Spotify',
        link: id => `https://open.spotify.com/${id}`,
    },
};

// makes the video cards for one tab
function renderProjects(tab) {
    return projects[tab].map(({ type = 'youtube', id, user, thumb, artist, description }) => {
        const platform = platforms[type];
        const link = platform.link(id, user);
        const image = thumb ?? (type === 'youtube' ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);

        // spotify cards open the song, everything else plays in the box
        const media = type === 'spotify'
            ? `<a class="project-video spotify" href="${link}" target="_blank" rel="noopener noreferrer" aria-label="Open ${artist} on Spotify">
                    <img data-spotify-id="${id}" alt="">
                    <span class="play-icon">&#9654;</span>
                </a>`
            : `<button class="project-video ${type}" data-type="${type}" data-id="${id}" aria-label="Play video by ${artist}">
                    ${image ? `<img src="${image}" alt="">` : ''}
                    <span class="play-icon">&#9654;</span>
                </button>`;

        return `
            <div class="project">
                ${media}
                <div class="project-artist">${artist}</div>
                ${description ? `<div class="project-description">${description}</div>` : ''}
                <a class="project-link" href="${link}" target="_blank" rel="noopener noreferrer" aria-label="${artist} on ${platform.name}">${type === 'spotify' ? 'Listen' : 'Watch'} on ${platform.name}</a>
            </div>
        `;
    }).join('');
}

// gets the cover of each song from spotify
const spotifyCovers = {};

function loadSpotifyCovers(box) {
    box.querySelectorAll('img[data-spotify-id]').forEach(async (img) => {
        const id = img.dataset.spotifyId;
        try {
            if (!spotifyCovers[id]) {
                const trackUrl = encodeURIComponent(platforms.spotify.link(id));
                const response = await fetch(`https://open.spotify.com/oembed?url=${trackUrl}`);
                if (!response.ok) return;
                spotifyCovers[id] = (await response.json()).thumbnail_url;
            }
            if (spotifyCovers[id]) img.src = spotifyCovers[id];
        } catch {
            // no cover, the card keeps its green background
        }
    });
}

// makes the tab buttons + the videos of the first tab
function renderProjectsBox() {
    const tabs = Object.keys(projects);
    return `
        <div class="project-tabs">
            ${tabs.map((tab, i) => `
                <button class="project-tab ${i === 0 ? 'active' : ''}" data-tab="${tab}" aria-pressed="${i === 0}">${tab}</button>
            `).join('')}
        </div>
        <div class="projects-grid">${renderProjects(tabs[0])}</div>`;
}