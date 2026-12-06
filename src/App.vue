<template>
  <div class="game-container">
    <!-- Character -->
    <Character 
      :position="characterPosition" 
      :current-leg="currentLeg"
      :facing-direction="facingDirection"
      :is-throwing-coffee="isThrowingCoffee"
    />
    
    <!-- Coffee projectiles -->
    <Coffee />
    
    <!-- Bug enemies -->
    <Bug />
    
    <!-- Coffee splash effects -->
    <CoffeeSplash />
    
    
    
    <!-- Game UI -->
    <GameUI :level="currentLevel" :score="score" @go-to-level="(level) => goToSection(level - 1)" />
    
    <!-- Portfolio sections -->
    <div class="scroll-container" :style="{ transform: `translateX(-${currentSection * 100}vw)` }">
      <IntroSection @next="nextSection" />
      <AboutSection @next="nextSection" />
      <SkillsSection @next="nextSection" />
      <ProjectsSection @next="nextSection" />
      <ContactSection />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, provide, computed, watchEffect, toRef, ref } from 'vue'
import { inject } from '@vercel/analytics'
import { useGameStore } from './stores/gameStore'
import Character from './components/Character.vue'
import Coffee from './components/Coffee.vue'
import Bug from './components/Bug.vue'
import CoffeeSplash from './components/CoffeeSplash.vue'
import GameUI from './components/GameUI.vue'
import IntroSection from './components/sections/IntroSection.vue'
import AboutSection from './components/sections/AboutSection.vue'
import SkillsSection from './components/sections/SkillsSection.vue'
import ProjectsSection from './components/sections/ProjectsSection.vue'
import ContactSection from './components/sections/ContactSection.vue'
import { useKeyboardControls } from './composables/useKeyboardControls'
import { useGameNavigation } from './composables/useGameNavigation'
import { useGameMechanics } from './composables/useGameMechanics'

const { currentSection, currentLevel, nextSection, goToSection } = useGameNavigation()

// Use Pinia store for state management
const gameStore = useGameStore()

// Create local reactive refs that sync with store
const score = ref(0)
const isPortalActive = ref(false)
const isThrowingCoffee = ref(false)

// Sync local refs with store - store returns primitive values, not refs!
watchEffect(() => {
  score.value = gameStore.score || 0
  isPortalActive.value = gameStore.isPortalActive || false
  isThrowingCoffee.value = gameStore.isThrowingCoffee || false
})

const {
  throwCoffee,
  gameLoop,
  checkPortalCollision,
  awardSpeedBonus
} = useGameMechanics(currentLevel)

const { position: characterPosition, currentLeg, facingDirection } = useKeyboardControls(
  { x: 0, y: 0 },
  () => {
    throwCoffee(characterPosition, facingDirection.value)
  },
  (position) => {
    if (checkPortalCollision(position)) {
      awardSpeedBonus(currentLevel.value)
      nextSection()
      return true
    }
    return false
  }
)

// Provide portal state to child components
provide('isPortalActive', isPortalActive)

let gameLoopInterval: number

onMounted(() => {
  // Initialize Vercel Analytics
  inject()
  
  // Start game loop
  gameLoopInterval = window.setInterval(gameLoop, 1000 / 60) // 60 FPS
})

onUnmounted(() => {
  if (gameLoopInterval) {
    clearInterval(gameLoopInterval)
  }
})
</script>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.scroll-container {
  display: flex;
  height: 100vh;
  width: 500vw;
  transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
</style>
