import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

function main() {
	// 描画設定
	const renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setPixelRatio(window.devicePixelRatio);
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	document.body.appendChild(renderer.domElement);

	// 再生バー
	const progressBox = document.createElement('div');
	progressBox.style.position = 'fixed';
	progressBox.style.left = '50%';
	progressBox.style.bottom = '28px';
	progressBox.style.transform = 'translateX(-50%)';
	progressBox.style.width = '520px';
	progressBox.style.height = '12px';
	progressBox.style.background = 'rgba(255,255,255,0.28)';
	progressBox.style.borderRadius = '999px';
	progressBox.style.overflow = 'visible';
	progressBox.style.zIndex = '10';
	progressBox.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
	progressBox.style.cursor = 'pointer';

	const progressBar = document.createElement('div');
	progressBar.style.width = '0%';
	progressBar.style.height = '100%';
	progressBar.style.background = '#9aa4b5';
	progressBar.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
	progressBar.style.transition = 'background 0.25s, box-shadow 0.25s';
	progressBar.style.borderRadius = '999px';

	const progressKnob = document.createElement('div');
	progressKnob.style.position = 'absolute';
	progressKnob.style.left = '0%';
	progressKnob.style.top = '50%';
	progressKnob.style.transform = 'translate(-50%, -50%)';
	progressKnob.style.width = '16px';
	progressKnob.style.height = '16px';
	progressKnob.style.borderRadius = '50%';
	progressKnob.style.background = '#ffffff';
	progressKnob.style.boxShadow = '0 0 12px rgba(31,163,232,0.9)';
	progressKnob.style.pointerEvents = 'none';

	progressBox.appendChild(progressBar);
	progressBox.appendChild(progressKnob);
	document.body.appendChild(progressBox);

	// 再生位置変更
	progressBox.addEventListener('click', function (event) {
		if (!music.duration) {
			return;
		}

		const rect = progressBox.getBoundingClientRect();
		const clickX = event.clientX - rect.left;
		const rate = Math.min(Math.max(clickX / rect.width, 0), 1);

		music.currentTime = music.duration * rate;
	});

	// 時間表示
	const timeText = document.createElement('div');
	timeText.style.position = 'fixed';
	timeText.style.left = '50%';
	timeText.style.bottom = '45px';
	timeText.style.transform = 'translateX(-50%)';
	timeText.style.color = '#ffffff';
	timeText.style.fontFamily = 'sans-serif';
	timeText.style.fontSize = '14px';
	timeText.style.zIndex = '10';
	timeText.textContent = '0:00 / 0:00';
	document.body.appendChild(timeText);

	// カメラ
	const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
	camera.position.set(0, 1.5, 5.5);

	// マウス操作
	const controls = new OrbitControls(camera, renderer.domElement);
	controls.target.set(0, 1.4, 0);
	controls.update();

	// シーン
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x071226);
	scene.fog = new THREE.Fog(0x071226, 2, 30.0);

	// 基本マテリアル
	const white = new THREE.MeshStandardMaterial({
		color: 0xffffff,
		roughness: 0.18,
		metalness: 0.0,
		emissive: 0x222222,
	});

	const blue = new THREE.MeshStandardMaterial({
		color: 0x1fa3e8,
		roughness: 0.18,
		metalness: 0.0,
		emissive: 0x05334d
	});

	const pink = new THREE.MeshStandardMaterial({
		color: 0xff9fc8,
		roughness: 0.18,
		metalness: 0.0,
		emissive: 0x4d1f35
	});

	const visualizerMaterial = new THREE.MeshStandardMaterial({
		color: 0xffffff,
		roughness: 0.08,
		metalness: 0.0,
		emissive: 0x444444,
		emissiveIntensity: 3
	});

	const heartMaterials = [pink, blue, white];
	const noteMaterials = [blue, pink, white];

	// 牛乳ラベル
	const milkTexture = new THREE.TextureLoader().load('./MILK.jpg');
	milkTexture.colorSpace = THREE.SRGBColorSpace;

	const milkLabelMaterial = new THREE.MeshStandardMaterial({
		map: milkTexture,
		roughness: 0.4,
		metalness: 0.0
	});

	// 牛乳パック
	const milkGroup = new THREE.Group();
	milkGroup.userData.jump = 0;
	milkGroup.userData.isMouseOver = false;
	scene.add(milkGroup);

	// ステージ床
	const floor = new THREE.Mesh(
		new THREE.CylinderGeometry(2.5, 2.5, 0.3, 64),
		new THREE.MeshStandardMaterial({
			color: 0x24304f,
			roughness: 0.12,
			metalness: 0.35,
			emissive: 0x080b16
		})
	);
	floor.position.y = -0.2;
	floor.receiveShadow = true;
	scene.add(floor);

	const floorGlow = new THREE.Mesh(
		new THREE.CircleGeometry(2.35, 96),
		new THREE.MeshBasicMaterial({
			color: 0x1fa3e8,
			transparent: true,
			opacity: 0.18,
			side: THREE.DoubleSide,
			depthWrite: false
		})
	);
	floorGlow.rotation.x = -Math.PI / 2;
	floorGlow.position.y = -0.035;
	scene.add(floorGlow);

	const floorGlowPink = new THREE.Mesh(
		new THREE.CircleGeometry(1.75, 96),
		new THREE.MeshBasicMaterial({
			color: 0xff9fc8,
			transparent: true,
			opacity: 0.10,
			side: THREE.DoubleSide,
			depthWrite: false
		})
	);
	floorGlowPink.rotation.x = -Math.PI / 2;
	floorGlowPink.position.y = -0.03;
	scene.add(floorGlowPink);

	// 牛乳パック形状
	const packW = 1.6;
	const packD = 1.6;
	const packH = 2.4;

	const body = new THREE.Mesh(new THREE.BoxGeometry(packW, packH, packD), white);
	body.position.y = packH / 2;
	body.castShadow = true;
	body.receiveShadow = true;
	milkGroup.add(body);

	const frontLabel = new THREE.Mesh(
		new THREE.PlaneGeometry(packW * 0.92, packH * 0.92),
		milkLabelMaterial
	);
	frontLabel.position.set(0, packH / 2, packD / 2 + 0.01);
	milkGroup.add(frontLabel);

	const backLabel = frontLabel.clone();
	backLabel.position.set(0, packH / 2, -packD / 2 - 0.01);
	backLabel.rotation.y = Math.PI;
	milkGroup.add(backLabel);

	// 屋根作成
	function makeRoof() {
		const h = 0.65;

		const shape = new THREE.Shape();
		shape.moveTo(-packD / 2, 0);
		shape.lineTo(packD / 2, 0);
		shape.lineTo(0, h);
		shape.lineTo(-packD / 2, 0);

		const geometry = new THREE.ExtrudeGeometry(shape, {
			depth: packW,
			bevelEnabled: false
		});

		geometry.center();

		const roof = new THREE.Mesh(geometry, blue);
		roof.rotation.y = Math.PI / 2;
		roof.position.y = packH + h / 2;
		roof.castShadow = true;
		roof.receiveShadow = true;

		return roof;
	}

	milkGroup.add(makeRoof());

	const top = new THREE.Mesh(
		new THREE.BoxGeometry(packW + 0.01, 0.3, packD * 0.05),
		white
	);
	top.position.y = 3.15;
	top.castShadow = true;
	top.receiveShadow = true;
	milkGroup.add(top);

	// 照明
	scene.add(new THREE.AmbientLight(0xffffff, 0.08));

	const light = new THREE.SpotLight(0xffc7e6, 100, 24, Math.PI / 5, 0.4);
	light.position.set(4, 7, 6);
	light.castShadow = true;
	light.shadow.mapSize.width = 2048;
	light.shadow.mapSize.height = 2048;
	scene.add(light);

	const fillLight = new THREE.DirectionalLight(0xffffff, 0.45);
	fillLight.position.set(-4, 4, 5);
	scene.add(fillLight);

	// ステージライト
	const liveLightBlue = new THREE.SpotLight(0x1fa3e8, 30, 24, Math.PI / 11, 0.75);
	liveLightBlue.position.set(-5.2, 5.2, 3.8);
	liveLightBlue.target.position.set(0, 1.15, 0);
	liveLightBlue.userData.targetCenter = new THREE.Vector3(0, 1.15, 0);
	liveLightBlue.userData.targetRadius = 2;
	liveLightBlue.userData.targetSpeed = 0.45;
	liveLightBlue.userData.targetPhase = 0;
	liveLightBlue.castShadow = true;
	liveLightBlue.shadow.mapSize.width = 2048;
	liveLightBlue.shadow.mapSize.height = 2048;
	scene.add(liveLightBlue);
	scene.add(liveLightBlue.target);

	const liveLightPink = new THREE.SpotLight(0xff9fc8, 30, 24, Math.PI / 11, 0.75);
	liveLightPink.position.set(5.2, 5.0, 3.8);
	liveLightPink.target.position.set(0, 1.15, 0);
	liveLightPink.userData.targetCenter = new THREE.Vector3(0, 1.15, 0);
	liveLightPink.userData.targetRadius = 2;
	liveLightPink.userData.targetSpeed = 0.40;
	liveLightPink.userData.targetPhase = Math.PI * 0.5;
	liveLightPink.castShadow = true;
	liveLightPink.shadow.mapSize.width = 2048;
	liveLightPink.shadow.mapSize.height = 2048;
	scene.add(liveLightPink);
	scene.add(liveLightPink.target);

	const liveLightWhite = new THREE.SpotLight(0xffffff, 30, 24, Math.PI / 11, 0.75);
	liveLightWhite.position.set(0, 5.6, 4.6);
	liveLightWhite.target.position.set(0, 1.25, 0);
	liveLightWhite.userData.targetCenter = new THREE.Vector3(0, 1.25, 0);
	liveLightWhite.userData.targetRadius = 1.2;
	liveLightWhite.userData.targetSpeed = -0.5;
	liveLightWhite.userData.targetPhase = Math.PI;
	liveLightWhite.castShadow = true;
	liveLightWhite.shadow.mapSize.width = 2048;
	liveLightWhite.shadow.mapSize.height = 2048;
	scene.add(liveLightWhite);
	scene.add(liveLightWhite.target);

	// 背景動画
	const video = document.createElement('video');
	video.src = './audience.mp4';
	video.loop = true;
	video.muted = true;
	video.playsInline = true;
	video.crossOrigin = 'anonymous';

	const videoTexture = new THREE.VideoTexture(video);
	videoTexture.colorSpace = THREE.SRGBColorSpace;

	const audienceMaterial = new THREE.MeshBasicMaterial({
		map: videoTexture,
		side: THREE.BackSide,
		color: 0x777777
		
	});

	const audienceWall = new THREE.Mesh(
		new THREE.SphereGeometry(18, 64, 32),
		audienceMaterial
	);

	audienceWall.position.set(0, 2.0, 0);
	scene.add(audienceWall);

	// 光線表現
	function makeLightBeam(color, opacity) {
		const geometry = new THREE.CylinderGeometry(3, 0.1, 9.4, 48, 1, true);
		const material = new THREE.MeshBasicMaterial({
			color: color,
			transparent: true,
			opacity: opacity,
			side: THREE.DoubleSide,
			depthWrite: false,
			blending: THREE.AdditiveBlending
		});

		const beam = new THREE.Mesh(geometry, material);
		beam.rotation.x = Math.PI / 2;
		scene.add(beam);
		return beam;
	}

	const beamBlue = makeLightBeam(0x1fa3e8, 0.12);
	const beamPink = makeLightBeam(0xff9fc8, 0.10);
	const beamWhite = makeLightBeam(0xffffff, 0.1);

	// 音楽ビジュアライザー
	const visualizerGroup = new THREE.Group();
	visualizerGroup.position.set(0, 1.75, -3.0);
	visualizerGroup.rotation.x = 0;
	scene.add(visualizerGroup);

	const visualizerBars = [];
	const barCount = 102;
	const visualizerRadius = 2.75;

	for (let i = 0; i < barCount; i++) {
		const angle = (i / barCount) * Math.PI * 2;

		const barMaterial = visualizerMaterial.clone();

		if (i % 5 === 0) {
			barMaterial.color.set(0x1fa3e8);
			barMaterial.emissive.set(0x05334d);
		} else if (i % 7 === 0) {
			barMaterial.color.set(0xff9fc8);
			barMaterial.emissive.set(0x4d1f35);
		} else {
			barMaterial.color.set(0xffffff);
			barMaterial.emissive.set(0x444444);
		}

		const bar = new THREE.Mesh(
			new THREE.BoxGeometry(0.06, 3.0, 0.06),
			barMaterial
		);

		bar.position.set(
			Math.cos(angle) * visualizerRadius,
			Math.sin(angle) * visualizerRadius,
			0
		);

		bar.rotation.z = angle - Math.PI / 2;
		bar.userData.angle = angle;
		bar.userData.baseLength = 0.3 + Math.random() * 0.8;
		bar.userData.currentScale = 0.12;
		bar.userData.randomOffset = Math.random() * Math.PI * 2;

		visualizerGroup.add(bar);
		visualizerBars.push(bar);
	}

	// 画面サイズ対応
	window.addEventListener('resize', function () {
		camera.aspect = window.innerWidth / window.innerHeight;
		camera.updateProjectionMatrix();
		renderer.setSize(window.innerWidth, window.innerHeight);
	});

	// ハート
	const hearts = [];

	function makeHeart(x, y, z, s, materialIndex) {
		const shape = new THREE.Shape();

		shape.moveTo(0, 0.25);
		shape.bezierCurveTo(0, 0.62, -0.62, 0.62, -0.62, 0.12);
		shape.bezierCurveTo(-0.62, -0.25, -0.18, -0.48, 0, -0.75);
		shape.bezierCurveTo(0.18, -0.48, 0.62, -0.25, 0.62, 0.12);
		shape.bezierCurveTo(0.62, 0.62, 0, 0.62, 0, 0.02);

		const geometry = new THREE.ExtrudeGeometry(shape, {
			depth: 0.3,
			bevelEnabled: true,
			bevelSize: 0.03,
			bevelThickness: 0.03,
			bevelSegments: 2
		});

		const heart = new THREE.Mesh(geometry, heartMaterials[materialIndex]);
		heart.userData.colorIndex = materialIndex;
		heart.userData.baseY = y;
		heart.userData.floatSpeed = 1.2 + Math.random() * 0.8;
		heart.userData.floatRange = 0.06 + Math.random() * 0.04;
		heart.userData.rotateSpeed = 0.006 + Math.random() * 0.008;
		heart.userData.baseScale = s;
		heart.userData.isMouseOver = false;

		heart.scale.set(s, s, s);
		heart.position.set(x, y, z);
		heart.castShadow = true;

		scene.add(heart);
		hearts.push(heart);
	}

	makeHeart(-4.2, 3.2, 0.2, 0.55, 0);
	makeHeart(-3.2, 1.55, 0.5, 0.55, 1);
	makeHeart(-2.3, 3.45, -0.8, 0.35, 2);
	makeHeart(-1.1, 4.25, -0.5, 0.35, 0);
	makeHeart(1.7, 4.0, 0.8, 0.32, 0);
	makeHeart(3.1, 3.45, -0.5, 0.45, 1);
	makeHeart(3.5, 1.8, -0.2, 0.45, 2);
	makeHeart(4.0, 2.65, 0.4, 0.32, 0);


	// パーティクル
	const particles = [];

	function createBurstParticles(origin) {
	const particleCount = 55;

	for (let i = 0; i < particleCount; i++) {
		const materialIndex = i % heartMaterials.length;
		const size = 0.035 + Math.random() * 0.055;

		let geometry;

		if (i % 3 === 0) {
			geometry = new THREE.SphereGeometry(size, 12, 8);
		} else if (i % 3 === 1) {
			geometry = new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5);
		} else {
			geometry = new THREE.TetrahedronGeometry(size * 1.4);
		}

		const particle = new THREE.Mesh(
			geometry,
			heartMaterials[materialIndex].clone()
		);

		if (origin) {
			particle.position.copy(origin);
		} else {
			particle.position.set(
				milkGroup.position.x,
				milkGroup.position.y + 1.7,
				milkGroup.position.z + 0.45
			);
		}

		const angle = Math.random() * Math.PI * 2;
		const speed = 0.025 + Math.random() * 0.045;

		particle.userData.velocity = new THREE.Vector3(
			Math.cos(angle) * speed,
			0.03 + Math.random() * 0.05,
			Math.sin(angle) * speed
		);

		particle.userData.life = 1.0;
		particle.userData.decay = 0.012 + Math.random() * 0.012;

		scene.add(particle);
		particles.push(particle);
	}
}

	// 音符
	const notes = [];

	function makeNote(x, y, z, s, materialIndex) {
		const material = noteMaterials[materialIndex];
		const note = new THREE.Group();

		const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), material);
		head.scale.set(1.25, 0.8, 0.25);
		head.castShadow = true;
		note.add(head);

		const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), material);
		stem.position.set(0.18, 0.35, 0);
		stem.castShadow = true;
		note.add(stem);

		const flagShape = new THREE.Shape();
		flagShape.moveTo(0, 0);
		flagShape.bezierCurveTo(0.35, -0.05, 0.35, -0.35, 0.05, -0.45);
		flagShape.lineTo(0.05, -0.25);
		flagShape.bezierCurveTo(0.25, -0.18, 0.22, -0.08, 0, 0);

		const flag = new THREE.Mesh(
			new THREE.ExtrudeGeometry(flagShape, {
				depth: 0.04,
				bevelEnabled: false
			}),
			material
		);
		flag.position.set(0.18, 0.72, -0.02);
		flag.castShadow = true;
		note.add(flag);

		note.position.set(x, y, z);
		note.scale.set(s, s, s);

		note.userData.colorIndex = materialIndex;
		note.userData.baseY = y;
		note.userData.floatSpeed = 1.0 + Math.random() * 0.8;
		note.userData.floatRange = 0.08 + Math.random() * 0.06;
		note.userData.rotateSpeed = 0.008 + Math.random() * 0.009;
		note.userData.baseScale = s;
		note.userData.isMouseOver = false;

		scene.add(note);
		notes.push(note);
	}

	makeNote(-3.4, 2.4, 0.6, 0.75, 0);
	makeNote(-2.5, 3.25, 0.9, 0.75, 2);
	makeNote(-2.2, 1.75, 0.2, 0.65, 1);
	makeNote(0.55, 4.15, -0.5, 0.55, 0);
	makeNote(2.35, 2.75, -1.0, 0.55, 2);
	makeNote(3.0, 3.8, 0.6, 0.65, 1);

	// マウス判定
	const raycaster = new THREE.Raycaster();
	const mouse = new THREE.Vector2();

	// 音楽再生
	const music = new Audio('./HappyMILK.mp3');
	music.loop = true;
	music.volume = 0.5;
	music.preload = 'auto';

	let isMusicPlaying = false;
	let audioContext = null;
	let analyserNode = null;
	let frequencyData = null;
	let sourceNode = null;

	// 音声解析
	function setupAudioAnalyser() {
		if (audioContext) {
			return;
		}

		audioContext = new (window.AudioContext || window.webkitAudioContext)();
		analyserNode = audioContext.createAnalyser();
		analyserNode.fftSize = 256;
		analyserNode.smoothingTimeConstant = 0.82;

		sourceNode = audioContext.createMediaElementSource(music);
		sourceNode.connect(analyserNode);
		analyserNode.connect(audioContext.destination);

		frequencyData = new Uint8Array(analyserNode.frequencyBinCount);
	}

	// マウスオーバー処理
	window.addEventListener('mousemove', function (event) {
		mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
		mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

		raycaster.setFromCamera(mouse, camera);

		const heartIntersects = raycaster.intersectObjects(hearts);

		if (heartIntersects.length > 0) {
			const heart = heartIntersects[0].object;

			if (!heart.userData.isMouseOver) {
				heart.userData.colorIndex = (heart.userData.colorIndex + 1) % heartMaterials.length;
				heart.material = heartMaterials[heart.userData.colorIndex];
				heart.userData.isMouseOver = true;
			}
		}

		for (let i = 0; i < hearts.length; i++) {
			if (heartIntersects.length === 0 || heartIntersects[0].object !== hearts[i]) {
				hearts[i].userData.isMouseOver = false;
			}
		}

		const noteIntersects = raycaster.intersectObjects(notes, true);
		let hitNote = null;

		if (noteIntersects.length > 0) {
			hitNote = noteIntersects[0].object;

			while (hitNote.parent && !notes.includes(hitNote)) {
				hitNote = hitNote.parent;
			}

			if (!hitNote.userData.isMouseOver) {
				hitNote.userData.colorIndex = (hitNote.userData.colorIndex + 1) % noteMaterials.length;
				const newMaterial = noteMaterials[hitNote.userData.colorIndex];

				hitNote.traverse(function (child) {
					if (child.isMesh) {
						child.material = newMaterial;
					}
				});

				hitNote.userData.isMouseOver = true;
			}
		}

		for (let i = 0; i < notes.length; i++) {
			if (hitNote !== notes[i]) {
				notes[i].userData.isMouseOver = false;
			}
		}

		const milkIntersects = raycaster.intersectObject(body);

		if (milkIntersects.length > 0) {
			if (!milkGroup.userData.isMouseOver) {
				milkGroup.userData.jump = 1.0;
				milkGroup.userData.isMouseOver = true;
			}
		} else {
			milkGroup.userData.isMouseOver = false;
		}
	});


	// クリック・タップ処理
	window.addEventListener('pointerdown', async function (event) {
		mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
		mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

		raycaster.setFromCamera(mouse, camera);

		const clickedHearts = raycaster.intersectObjects(hearts);

		if (clickedHearts.length > 0) {
			createBurstParticles(clickedHearts[0].object.position.clone());
			return;
		}

		const clickedNotes = raycaster.intersectObjects(notes, true);

		if (clickedNotes.length > 0) {
			let clickedNote = clickedNotes[0].object;

			while (clickedNote.parent && !notes.includes(clickedNote)) {
				clickedNote = clickedNote.parent;
			}

			createBurstParticles(clickedNote.position.clone());
			return;
		}

		const milkIntersects = raycaster.intersectObjects(milkGroup.children, true);

		if (milkIntersects.length > 0) {
			milkGroup.userData.jump = 2.0;

			const milkBurstOrigin = new THREE.Vector3(
				milkGroup.position.x,
				milkGroup.position.y + 1.7,
				milkGroup.position.z + 0.45
			);

			if (isMusicPlaying) {
				music.pause();
				video.pause();
				isMusicPlaying = false;
				createBurstParticles(milkBurstOrigin);
				progressBar.style.background = '#9aa4b5';
				progressBar.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
				progressBox.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
			} else {
				setupAudioAnalyser();

				if (audioContext.state === 'suspended') {
					await audioContext.resume();
				}

				try {
					await music.play();
					await video.play();
					isMusicPlaying = true;
					createBurstParticles(milkBurstOrigin);
					progressBar.style.background = '#1fa3e8';
					progressBar.style.boxShadow = '0 0 14px rgba(31,163,232,0.95)';
					progressBox.style.boxShadow = '0 0 18px rgba(31,163,232,0.45)';
				} catch (error) {
					console.warn('Audio playback was blocked. Tap the milk pack again.', error);
				}
			}
		}
	});

	// 時間表記
	function formatTime(sec) {
		const m = Math.floor(sec / 60);
		const s = Math.floor(sec % 60);
		return m + ':' + String(s).padStart(2, '0');
	}

	let averageVolume = 0;

	// アニメーション用時計
	const clock = new THREE.Clock();

	// アニメーション
	function animate() {
	requestAnimationFrame(animate);

	const t = clock.getElapsedTime();

	// ライト移動
	liveLightBlue.position.x = -5.2 + Math.sin(t * 0.7) * 0.8;
	liveLightBlue.position.y = 5.2 + Math.cos(t * 0.5) * 0.25;
	liveLightBlue.position.z = 3.8 + Math.cos(t * 0.6) * 0.45;

	liveLightPink.position.x = 5.2 + Math.cos(t * 0.7) * 0.8;
	liveLightPink.position.y = 5.0 + Math.sin(t * 0.5) * 0.25;
	liveLightPink.position.z = 3.8 + Math.sin(t * 0.65) * 0.45;

	liveLightWhite.position.x = Math.sin(t * 0.45) * 0.65;
	liveLightWhite.position.y = 5.6 + Math.cos(t * 0.4) * 0.25;
	liveLightWhite.position.z = 4.6 + Math.sin(t * 0.5) * 0.45;

	// 照射先移動
	const blueCenter = liveLightBlue.userData.targetCenter;
	const pinkCenter = liveLightPink.userData.targetCenter;
	const whiteCenter = liveLightWhite.userData.targetCenter;

	liveLightBlue.target.position.set(
		blueCenter.x + Math.cos(t * liveLightBlue.userData.targetSpeed + liveLightBlue.userData.targetPhase) * liveLightBlue.userData.targetRadius,
		blueCenter.y,
		blueCenter.z + Math.sin(t * liveLightBlue.userData.targetSpeed + liveLightBlue.userData.targetPhase) * liveLightBlue.userData.targetRadius
	);
	liveLightBlue.target.updateMatrixWorld();

	liveLightPink.target.position.set(
		pinkCenter.x + Math.cos(t * liveLightPink.userData.targetSpeed + liveLightPink.userData.targetPhase) * liveLightPink.userData.targetRadius,
		pinkCenter.y,
		pinkCenter.z + Math.sin(t * liveLightPink.userData.targetSpeed + liveLightPink.userData.targetPhase) * liveLightPink.userData.targetRadius
	);
	liveLightPink.target.updateMatrixWorld();

	liveLightWhite.target.position.set(
		whiteCenter.x + Math.cos(t * liveLightWhite.userData.targetSpeed + liveLightWhite.userData.targetPhase) * liveLightWhite.userData.targetRadius,
		whiteCenter.y,
		whiteCenter.z + Math.sin(t * liveLightWhite.userData.targetSpeed + liveLightWhite.userData.targetPhase) * liveLightWhite.userData.targetRadius
	);
	liveLightWhite.target.updateMatrixWorld();

	function updateBeam(beam, spotLight, targetObject, scaleX, scaleY) {
		const mid = new THREE.Vector3().addVectors(spotLight.position, targetObject.position).multiplyScalar(0.5);
		beam.position.copy(mid);

		const direction = new THREE.Vector3().subVectors(targetObject.position, spotLight.position).normalize();
		beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

		beam.scale.set(scaleX, scaleY, scaleX);
	}

	updateBeam(beamBlue, liveLightBlue, liveLightBlue.target, 0.85, 0.95);
	updateBeam(beamPink, liveLightPink, liveLightPink.target, 0.85, 0.95);
	updateBeam(beamWhite, liveLightWhite, liveLightWhite.target, 0.85, 0.95);

	beamBlue.material.opacity = isMusicPlaying ? 0.08 + averageVolume * 0.16 : 0.055;
	beamPink.material.opacity = isMusicPlaying ? 0.07 + averageVolume * 0.14 : 0.05;
	beamWhite.material.opacity = isMusicPlaying ? 0.045 + averageVolume * 0.10 : 0.035;

	floorGlow.material.opacity = isMusicPlaying ? 0.20 + averageVolume * 0.22 : 0.10;
	floorGlowPink.material.opacity = isMusicPlaying ? 0.10 + averageVolume * 0.16 : 0.055;

	const hueShift = (t * 0.035) % 1;
	floorGlow.material.color.setHSL(0.55 + hueShift * 0.10, 0.75, 0.55);
	floorGlowPink.material.color.setHSL(0.88 + hueShift * 0.06, 0.75, 0.65);

	liveLightBlue.color.setHSL(0.54 + Math.sin(t * 0.25) * 0.03, 0.95, 0.58);
	liveLightPink.color.setHSL(0.90 + Math.cos(t * 0.22) * 0.025, 0.85, 0.70);
	liveLightWhite.intensity = 30 + averageVolume * 30;

	white.emissiveIntensity = 0.001 + averageVolume * 0.001;

	milkGroup.rotation.y += 0.01;

	for (let i = particles.length - 1; i >= 0; i--) {
		const particle = particles[i];

		particle.position.add(particle.userData.velocity);
		particle.userData.velocity.y -= 0.0015;

		particle.rotation.x += 0.04;
		particle.rotation.y += 0.05;

		particle.userData.life -= particle.userData.decay;
		particle.scale.setScalar(Math.max(0, particle.userData.life));

		if (particle.userData.life <= 0) {
			scene.remove(particle);
			particle.geometry.dispose();

			if (particle.material) {
				particle.material.dispose();
			}

			particles.splice(i, 1);
		}
	}

	if (isMusicPlaying) {
		const musicJump = Math.abs(Math.sin(t * 5.8));

		milkGroup.position.y = musicJump * 0.32;

		milkGroup.rotation.z =
			Math.sin(t * 5.8) *
			0.09;

		milkGroup.userData.jump = Math.max(milkGroup.userData.jump * 0.94, musicJump * 0.65);
	} else if (milkGroup.userData.jump > 0.001) {
		milkGroup.position.y =
			Math.abs(Math.sin(t * 8)) *
			0.25 *
			milkGroup.userData.jump;

		milkGroup.rotation.z =
			Math.sin(t * 8) *
			0.08 *
			milkGroup.userData.jump;

		milkGroup.userData.jump *= 0.96;
	} else {
		milkGroup.position.y = 0;
		milkGroup.rotation.z = 0;
	}

	for (let i = 0; i < hearts.length; i++) {
		hearts[i].rotation.y -= hearts[i].userData.rotateSpeed;
		hearts[i].position.y =
			hearts[i].userData.baseY +
			Math.sin(t * hearts[i].userData.floatSpeed + i) * hearts[i].userData.floatRange;

		const pulseScale = hearts[i].userData.baseScale * (1.0 + averageVolume * 0.16);
		hearts[i].scale.set(pulseScale, pulseScale, pulseScale);
	}

	for (let i = 0; i < notes.length; i++) {
		notes[i].rotation.y += notes[i].userData.rotateSpeed;
		notes[i].rotation.z = Math.sin(t * 0.8 + i) * 0.15;
		notes[i].position.y =
			notes[i].userData.baseY +
			Math.sin(t * notes[i].userData.floatSpeed + i * 1.5) * notes[i].userData.floatRange;

		const pulseScale = notes[i].userData.baseScale * (1.0 + averageVolume * 0.12);
		notes[i].scale.set(pulseScale, pulseScale, pulseScale);
	}

	if (isMusicPlaying && analyserNode && frequencyData) {
		analyserNode.getByteFrequencyData(frequencyData);

		let sum = 0;
		for (let i = 0; i < frequencyData.length; i++) {
			sum += frequencyData[i];
		}
		averageVolume = (sum / frequencyData.length) / 255;
	} else {
		averageVolume *= 0.92;
	}

	for (let i = 0; i < visualizerBars.length; i++) {
		const bar = visualizerBars[i];

		let wave = 0.12;

		if (isMusicPlaying && frequencyData) {
			const minIndex = 18;
			const maxIndex = 85;
			const index = Math.round(minIndex + ((i + 0.5) / visualizerBars.length) * (maxIndex - minIndex));

			const v1 = frequencyData[index] || 0;
			const v2 = frequencyData[(index + 1) % frequencyData.length] || 0;
			const v3 = frequencyData[(index + 2) % frequencyData.length] || 0;

			const value = (v1 + v2 + v3) / 3 / 255;
			wave = 0.12 + value * 2.4;
		}

		wave = Math.max(0.02, wave);
		bar.userData.currentScale +=
			(wave - bar.userData.currentScale) * 0.28;
		bar.scale.y = bar.userData.currentScale * bar.userData.baseLength;
	}

	visualizerGroup.rotation.z += isMusicPlaying
		? 0.003 + averageVolume * 0.008
		: 0.0005;

	const visualizerPulse = 1 + milkGroup.userData.jump * 0.075 + averageVolume * 0.05;
	visualizerGroup.scale.set(visualizerPulse, visualizerPulse, visualizerPulse);

	if (music.duration) {
		const percent = (music.currentTime / music.duration) * 100;
		progressBar.style.width = percent + '%';
		progressKnob.style.left = percent + '%';

		const current = formatTime(music.currentTime);
		const total = formatTime(music.duration);
		timeText.textContent = current + ' / ' + total;
	}

	if (!isMusicPlaying) {
		progressBar.style.background = '#9aa4b5';
		progressBar.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
		progressBox.style.boxShadow = '0 0 0 rgba(31,163,232,0)';
	}

	controls.update();
	renderer.render(scene, camera);
}

animate();
}

main();
