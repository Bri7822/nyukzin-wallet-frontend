<template>
  <!-- Full-screen overlay modal -->
  <Transition name="modal">
    <div v-if="show"
      class="fixed inset-0 bg-black/70 z-[200] flex items-end sm:items-center justify-center p-md"
      @click.self="$emit('close')"
    >
      <div class="bg-surface-container-lowest rounded-2xl w-full max-w-[420px] overflow-hidden card-shadow">

        <!-- Header -->
        <div class="flex items-center justify-between px-lg py-md border-b border-outline-variant/30">
          <div>
            <h3 class="font-manrope font-bold text-body-lg text-on-surface">Scan QR Code</h3>
            <p class="text-body-sm text-on-surface-variant font-inter">
              Point camera at the recipient's QR code
            </p>
          </div>
          <button @click="$emit('close')"
            class="text-on-surface-variant hover:text-error transition-colors p-xs rounded-lg hover:bg-error-container">
            <span class="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <!-- Camera viewport -->
        <div class="relative bg-black">
          <div class="w-full aspect-square relative overflow-hidden">

            <!-- Video feed -->
            <video
              ref="videoEl"
              class="w-full h-full object-cover"
              :class="cameraActive ? 'opacity-100' : 'opacity-0'"
              autoplay
              muted
              playsinline
            />

            <!-- Overlay frame with corner marks -->
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="relative w-52 h-52">
                <div class="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-secondary-fixed rounded-tl-lg"></div>
                <div class="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-secondary-fixed rounded-tr-lg"></div>
                <div class="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-secondary-fixed rounded-bl-lg"></div>
                <div class="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-secondary-fixed rounded-br-lg"></div>
                <div v-if="cameraActive" class="absolute left-1 right-1 h-0.5 bg-secondary-fixed/80 rounded-full scan-line"></div>
              </div>
            </div>

            <!-- Loading state -->
            <div v-if="!cameraActive && !cameraError"
              class="absolute inset-0 flex flex-col items-center justify-center gap-md text-white">
              <span class="material-symbols-outlined text-[48px] opacity-60 animate-pulse">
                qr_code_scanner
              </span>
              <p class="text-body-sm font-inter opacity-60">Starting camera...</p>
            </div>

            <!-- Camera error state -->
            <div v-if="cameraError"
              class="absolute inset-0 flex flex-col items-center justify-center gap-md text-white px-lg text-center">
              <span class="material-symbols-outlined text-[48px] text-error">
                no_photography
              </span>
              <p class="text-body-sm font-inter opacity-80">{{ cameraError }}</p>
            </div>
          </div>
        </div>

        <!-- Bottom actions -->
        <div class="px-lg py-md space-y-sm">
          <!-- Manual email entry fallback -->
          <p class="text-body-sm text-on-surface-variant font-inter text-center">
            — or enter email manually —
          </p>
          <div class="flex gap-sm">
            <input
              v-model="manualEmail"
              type="email"
              placeholder="recipient@email.com"
              class="flex-1 py-sm px-md bg-surface-container-low border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim focus:ring-2 focus:ring-secondary-fixed-dim/20 transition-all"
              @keyup.enter="submitManual"
            />
            <button
              @click="submitManual"
              :disabled="!manualEmail"
              class="px-lg py-sm bg-primary text-on-primary font-manrope font-bold rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50"
            >
              Go
            </button>
          </div>

          <!-- Upload QR image fallback -->
          <label class="flex items-center justify-center gap-xs py-sm text-body-sm text-on-surface-variant hover:text-secondary cursor-pointer transition-colors font-semibold">
            <span class="material-symbols-outlined text-[18px]">upload_file</span>
            Upload QR image
            <input
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleImageUpload"
            />
          </label>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { BrowserQRCodeReader }     from '@zxing/browser'

const props = defineProps({
  show: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'scanned'])

const videoEl      = ref(null)
const cameraActive = ref(false)
const cameraError  = ref('')
const manualEmail  = ref('')

let reader   = null
let controls = null

watch(() => props.show, async (val) => {
  if (val) {
    await startCamera()
  } else {
    stopCamera()
  }
})

async function startCamera() {
  cameraError.value  = ''
  cameraActive.value = false

  try {
    reader = new BrowserQRCodeReader()

    const devices = await BrowserQRCodeReader.listVideoInputDevices()

    if (!devices || devices.length === 0) {
      cameraError.value = 'No camera found. Please enter the email manually.'
      return
    }

    // Prefer back/rear camera on mobile
    const device = devices.find(d => /back|rear|environment/i.test(d.label)) || devices[0]

    controls = await reader.decodeFromVideoDevice(
      device.deviceId,
      videoEl.value,
      (result, err) => {
        if (result) {
          handleScanResult(result.getText())
        }
        // Ignore errors — they fire constantly when no QR in frame
      }
    )

    cameraActive.value = true
  } catch (err) {
    console.error('Camera error:', err)
    if (err.name === 'NotAllowedError') {
      cameraError.value = 'Camera access denied. Please allow camera access in your browser settings, or enter the email manually.'
    } else if (err.name === 'NotFoundError') {
      cameraError.value = 'No camera found on this device. Please enter the email manually.'
    } else {
      cameraError.value = 'Camera unavailable. Please enter the email manually.'
    }
  }
}

function stopCamera() {
  if (controls) {
    try { controls.stop() } catch { /* ignore */ }
    controls = null
  }
  cameraActive.value = false
}

/**
 * Parse the scanned QR text.
 * Nyukzin QR format: /transfer?email=xxx@xxx.com&name=Alice
 * Also handles legacy format: /transfer?to=5&name=Alice
 */
function handleScanResult(text) {
  stopCamera()

  try {
    const url   = new URL(text)
    const email = url.searchParams.get('email')
    const name  = url.searchParams.get('name')
    const to    = url.searchParams.get('to') // legacy wallet ID format

    if (email) {
      emit('scanned', { email, name: name || '', walletId: null })
      emit('close')
      return
    }

    if (to) {
      // Legacy format — emit walletId and let parent handle it
      emit('scanned', { email: null, name: name || '', walletId: to })
      emit('close')
      return
    }
  } catch {
    // Not a URL — check if it's a raw email
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim())) {
      emit('scanned', { email: text.trim(), name: '', walletId: null })
      emit('close')
      return
    }

    // Check if raw wallet ID number
    if (/^\d+$/.test(text.trim())) {
      emit('scanned', { email: null, name: '', walletId: text.trim() })
      emit('close')
      return
    }
  }

  // Unrecognised QR
  cameraError.value = 'Invalid QR code. Please scan a Nyukzin wallet QR or enter the email manually.'
  setTimeout(() => startCamera(), 1500)
}

async function handleImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const imageUrl  = URL.createObjectURL(file)
    const imgReader = new BrowserQRCodeReader()
    const result    = await imgReader.decodeFromImageUrl(imageUrl)
    URL.revokeObjectURL(imageUrl)
    handleScanResult(result.getText())
  } catch {
    cameraError.value = 'Could not read QR code from image. Please try again or enter manually.'
  }
}

function submitManual() {
  if (!manualEmail.value) return
  emit('scanned', { email: manualEmail.value.trim(), name: '', walletId: null })
  emit('close')
  manualEmail.value = ''
}

onUnmounted(() => stopCamera())
</script>

<style scoped>
@keyframes scanLine {
  0%   { top: 4px; }
  50%  { top: calc(100% - 4px); }
  100% { top: 4px; }
}
.scan-line {
  animation: scanLine 2s ease-in-out infinite;
}

.modal-enter-active { transition: all 0.25s ease; }
.modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: translateY(20px); }
</style>