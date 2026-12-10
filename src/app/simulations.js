// The list of simulations. To add a new one: build its page, then add an entry here.
// The homepage cards, the navigation and the routes all read from this list.
//
//   status 'available' : needs `path` (like '/explorer') and `Page`
//   status 'soon'      : shown as a placeholder card, no page yet

import {
  ConvolutionPreview, FourierPreview, FunctionPreview,
} from '../components/previews/previews.jsx'
import ConvolutionPage from '../pages/ConvolutionPage.jsx'
import ExplorerPage from '../pages/ExplorerPage.jsx'
import FourierPage from '../pages/FourierPage.jsx'

export const SIMULATIONS = [
  {
    id: 'explorer',
    title: 'Function Explorer',
    navLabel: 'Explorer',
    summary: 'Type an equation and every parameter in it becomes a slider. See what amplitude, frequency and phase really do.',
    status: 'available',
    path: '/explorer',
    Page: ExplorerPage,
    Preview: FunctionPreview,
  },
  {
    id: 'fourier',
    title: 'Fourier Series',
    navLabel: 'Fourier',
    summary: 'Build square, sawtooth and triangle waves out of sines, one harmonic at a time, and watch the approximation sharpen.',
    status: 'available',
    path: '/fourier',
    Page: FourierPage,
    Preview: FourierPreview,
  },
  {
    id: 'convolution',
    title: 'Convolution',
    navLabel: 'Convolution',
    summary: 'Flip, shift and multiply two signals: the area of their overlap traces out the convolution.',
    status: 'available',
    path: '/convolution',
    Page: ConvolutionPage,
    Preview: ConvolutionPreview,
  },
]