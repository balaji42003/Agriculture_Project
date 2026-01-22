// API Configuration
// Change the BASE_IP to your server IP address - this will apply to all services

const BASE_IP = '10.20.146.246'; // Change this to your server IP

// Service configurations with their respective ports
const API_CONFIG = {
  DISEASE_DIAGNOSIS: {
    BASE_URL: `http://${BASE_IP}:5000`,
    ENDPOINTS: {
      PREDICT: '/predict'
    }
  },
  
  VOICE_ASSISTANT: {
    BASE_URL: `http://${BASE_IP}:5001`,
    ENDPOINTS: {
      PROCESS_TEXT: '/process_text',
      PROCESS_AUDIO: '/process_audio'
    }
  },
  
  CROP_COST_ESTIMATOR: {
    BASE_URL: `http://${BASE_IP}:5002`,
    ENDPOINTS: {
      ESTIMATE: '/estimate'
    }
  },
  
  WATER_SCHEDULER: {
    BASE_URL: `http://${BASE_IP}:5003`,
    ENDPOINTS: {
      SCHEDULE: '/schedule',
      PREDICT: '/predict'
    }
  }
};

// Helper functions to get full URLs
export const getDiseaseDiagnosisUrl = (endpoint) => 
  `${API_CONFIG.DISEASE_DIAGNOSIS.BASE_URL}${API_CONFIG.DISEASE_DIAGNOSIS.ENDPOINTS[endpoint]}`;

export const getVoiceAssistantUrl = (endpoint) => 
  `${API_CONFIG.VOICE_ASSISTANT.BASE_URL}${API_CONFIG.VOICE_ASSISTANT.ENDPOINTS[endpoint]}`;

export const getCropCostEstimatorUrl = (endpoint) => 
  `${API_CONFIG.CROP_COST_ESTIMATOR.BASE_URL}${API_CONFIG.CROP_COST_ESTIMATOR.ENDPOINTS[endpoint]}`;

export const getWaterSchedulerUrl = (endpoint) => 
  `${API_CONFIG.WATER_SCHEDULER.BASE_URL}${API_CONFIG.WATER_SCHEDULER.ENDPOINTS[endpoint]}`;

// Export the config for direct access if needed
export default API_CONFIG;
