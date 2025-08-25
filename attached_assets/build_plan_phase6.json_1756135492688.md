# build_plan_phase6.json

{

"repo_mapping": {

"client_styles": "/client/src/styles/felt.css.ts (or Tailwind theme tokens)",

"client_hero": "/client/src/components/hero/HeroSection.tsx",

"client_voice": "/client/src/voice/* (adapters, IntentRouter, VoiceManager, VoiceNavigation)",

"client_offline": "/client/src/offline/* (serviceWorker.ts, syncQueue.ts, hooks)",

"client_settings": "/client/src/settings/ParentalControls.tsx",

"client_pages": "/client/src/pages/* (Homepage, About, Pricing, Activities, Dashboard)",

"server_routes": "/server/src/routes/* (activities, progress, achievements, parental-policies, voice, nlu)",

"server_voice_module": "/server/src/modules/voice/

*","shared": "/shared/*

(constants, zod schemas, domain enums, DTOs, types)"

},

"shared_packages": {

"constants": [

"INTENTS (NAVIGATE, START_ACTIVITY, PAUSE, CHANGE_LANG, TUTORING_QUERY)",

"ROLES (PARENT, CHILD, ADMIN)",

"PATCHES (ACHIEVEMENTS enum with ids, labels, xp)",

"POLICIES (timeLimit, ageBand, sensitivity, sharing)"

],

"types": [

"Intent { type, payload, locale }",

"IntentResult { action, params, responseText?, requireTTS? }",

"ParentalPolicy { sessionLimitMin, dailyLimitMin, ageBand, sensitivity, sharing }",

"ProgressDTO, ActivityDTO, PatchDTO",

"CharacterVariant { id, name, ageRange, localePhrases: Record<string, string[]> }"

],

"zod_schemas": [

"IntentSchema",

"ParentalPolicySchema",

"ProgressSchema",

"ActivitySchema"

]

},

"character_variants": [

{ "id": "teddy", "name": "Fuzzy Teddy", "ageRange": "2-4", "locales": ["en","es","th","fr"] },

{ "id": "buddy", "name": "Buddy (Bordoodle Puppy)", "ageRange": "5-7", "locales": ["en","es","th","fr"] },

{ "id": "owl", "name": "Weave Owl", "ageRange": "8-10", "locales": ["en","es","th","fr"] },

{ "id": "stitch", "name": "Stitch Artist", "ageRange": "11-12", "locales": ["en","es","th","fr"] }

],

"analytics_events": [

"hero_cta_click",

"time_to_first_activity",

"adapter_switch",

"mic_error",

"offline_queue_size",

"trial_started",

"trial_completed",

"patch_earned"

],

"workbox_config": {

"precache": ["index.html","assets/hero-

*.{webp,avif}","assets/characters/*

","assets/models/

*","fonts/*

"],

"runtime": {

"api": "network-first",

"images": "stale-while-revalidate",

"models": "cache-first"

},

"background_sync": ["voice-intents","activity-progress"],

"versioning": "workbox-build revision + appVersion env",

"scope": "/"

},

"risks": [

{ "name": "mobile_speech_variability", "mitigation": ["adapter toggle","text input fallback","clear Listening/Thinking/Speaking UI states"] },

{ "name": "3d_asset_weight", "mitigation": ["idle-callback gating","SD assets for mobile","code-splitting"] },

{ "name": "pwa_cache_staleness", "mitigation": ["cache versioning","Update available toast","network-first for critical reads"] }

]

}