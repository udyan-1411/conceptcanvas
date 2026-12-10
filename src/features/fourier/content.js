// Educational text. Short on purpose.

export const GENERAL = [
  {
    title: 'What a Fourier series does',
    text: 'It writes a repeating shape as a sum of sine waves. Harmonic n completes n cycles per period, and its weight says how much of that frequency the shape contains.',
  },
  {
    title: 'Why more terms help',
    text: 'The first harmonics build the overall shape; higher ones add fine detail and sharp corners. Every extra term shrinks what is left over.',
  },
]

export const BY_WAVEFORM = {
  square: {
    about: 'Jumps between +A and −A twice per period.',
    oddEven: 'Only odd harmonics appear. The even ones cancel because the second half of the wave is the first half flipped.',
    gibbs: 'Near each jump the sum overshoots by about 9% of the jump height. More terms squeeze the ripples closer to the jump, but the overshoot never shrinks. Compare N = 5 with N = 50.',
  },
  sawtooth: {
    about: 'Ramps up from −A to A, then drops back instantly.',
    oddEven: 'Every harmonic appears, alternating in sign, and each shrinks like 1/n.',
    gibbs: 'The sudden drop is a jump, so the same overshoot of about 9% appears there, however many terms you add.',
  },
  triangle: {
    about: 'Rises and falls in straight lines between −A and A.',
    oddEven: 'Only odd harmonics appear, and they shrink like 1/n², so a few terms already look right.',
    gibbs: 'There are no jumps, so there is no Gibbs overshoot: the approximation converges smoothly, even at the corners.',
  },
}