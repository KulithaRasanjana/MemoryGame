import { Audio } from "expo-av";

let flipSound: Audio.Sound;
let matchSound: Audio.Sound;
let winSound: Audio.Sound;
let archiverSound: Audio.Sound;
let lostSound: Audio.Sound;

export const loadSounds = async () => {

  flipSound = new Audio.Sound();
  matchSound = new Audio.Sound();
  winSound = new Audio.Sound();
  archiverSound = new Audio.Sound();
  lostSound = new Audio.Sound();

  await flipSound.loadAsync(require("../../assets/sounds/flip.mp3"));
  await matchSound.loadAsync(require("../../assets/sounds/match.mp3"));
  await winSound.loadAsync(require("../../assets/sounds/win.mp3"));
  await archiverSound.loadAsync(require("../../assets/sounds/archiver.mp3"));
  await lostSound.loadAsync(require("../../assets/sounds/lost.mp3"));
};

export const playFlipSound = async () => {
  try { await flipSound?.replayAsync(); } catch {}
};

export const playMatchSound = async () => {
  try { await matchSound?.replayAsync(); } catch {}
};

export const playWinSound = async () => {
  try { await winSound?.replayAsync(); } catch {}
};

export const playArchiverSound = async () => {
  try { await archiverSound?.replayAsync(); } catch {}
};

export const playLostSound = async () => {
  try { await lostSound?.replayAsync(); } catch {}
};
