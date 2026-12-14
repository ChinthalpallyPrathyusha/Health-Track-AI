"""Educational metadata for conditions supported by the synthetic ML model."""

CONDITION_DETAILS = {
    "Common Cold": {
        "description": (
            "A common viral infection of the upper respiratory tract (nose and throat). "
            "It is usually mild and typically resolves with rest and hydration."
        ),
        "associated_symptoms": [
            "Runny nose",
            "Sneezing",
            "Sore throat",
            "Nasal congestion",
            "Cough",
        ],
        "general_guidance": (
            "Rest, stay hydrated, and consider consulting a pharmacist or healthcare "
            "provider if symptoms persist beyond 10 days or worsen."
        ),
    },
    "Influenza": {
        "description": (
            "A contagious viral respiratory illness that tends to come on more suddenly "
            "and intensely than a common cold, often affecting the whole body."
        ),
        "associated_symptoms": [
            "Fever",
            "Chills",
            "Body pain",
            "Muscle pain",
            "Fatigue",
            "Cough",
        ],
        "general_guidance": (
            "Monitor temperature, prioritize rest and fluids, and seek medical advice "
            "promptly if you experience breathing difficulty or high persistent fever."
        ),
    },
    "Migraine": {
        "description": (
            "A neurological condition characterized by recurring moderate-to-severe "
            "throbbing headaches, frequently accompanied by sensory sensitivities."
        ),
        "associated_symptoms": [
            "Headache",
            "Light sensitivity",
            "Nausea",
            "Dizziness",
            "Vomiting",
        ],
        "general_guidance": (
            "Resting in a quiet, dark room may ease discomfort. Discuss recurring or "
            "severe headaches with a healthcare professional."
        ),
    },
    "Allergy": {
        "description": (
            "An immune system response triggered by environmental or dietary allergens "
            "such as pollen, dust, pet dander, or certain foods."
        ),
        "associated_symptoms": [
            "Sneezing",
            "Runny nose",
            "Itching",
            "Eye irritation",
            "Skin rash",
        ],
        "general_guidance": (
            "Identifying and limiting exposure to triggers can help. Seek emergency care "
            "immediately if swelling of the face/throat or trouble breathing occurs."
        ),
    },
    "Gastroenteritis": {
        "description": (
            "Inflammation of the stomach and intestines, commonly caused by viral or "
            "bacterial infections, leading to digestive upset."
        ),
        "associated_symptoms": [
            "Diarrhea",
            "Abdominal pain",
            "Nausea",
            "Vomiting",
            "Fever",
        ],
        "general_guidance": (
            "Focus on oral rehydration with water or electrolyte solutions. Seek medical "
            "attention if signs of dehydration or severe abdominal pain develop."
        ),
    },
    "Food Poisoning": {
        "description": (
            "An acute digestive illness resulting from consuming contaminated food or "
            "beverages, often appearing within hours of exposure."
        ),
        "associated_symptoms": [
            "Vomiting",
            "Diarrhea",
            "Abdominal pain",
            "Nausea",
            "Chills",
        ],
        "general_guidance": (
            "Stay hydrated in small sips and rest the stomach. Contact a doctor if "
            "symptoms last more than 48 hours or include high fever."
        ),
    },
    "Sinusitis": {
        "description": (
            "Inflammation or swelling of the tissue lining the sinus cavities, often "
            "following a cold or allergic reaction and causing facial pressure."
        ),
        "associated_symptoms": [
            "Nasal congestion",
            "Headache",
            "Runny nose",
            "Sore throat",
            "Cough",
        ],
        "general_guidance": (
            "Steam inhalation and saline nasal rinses can offer temporary comfort. "
            "Consult a healthcare professional if facial pain or fever worsens."
        ),
    },
    "Tension Headache": {
        "description": (
            "The most common type of headache, typically felt as a dull, aching band "
            "around the forehead or tightness in the neck and shoulder muscles."
        ),
        "associated_symptoms": [
            "Headache",
            "Muscle pain",
            "Fatigue",
            "Back pain",
            "Eye irritation",
        ],
        "general_guidance": (
            "Stress management, hydration, posture breaks, and adequate sleep often help. "
            "Consult a doctor for sudden or unusually severe headaches."
        ),
    },
    "Viral Fever": {
        "description": (
            "A general elevation in body temperature triggered by an underlying viral "
            "infection as the immune system responds."
        ),
        "associated_symptoms": [
            "Fever",
            "Chills",
            "Weakness",
            "Body pain",
            "Fatigue",
        ],
        "general_guidance": (
            "Rest, stay hydrated, and track body temperature. Seek medical evaluation if "
            "fever stays high or new concerning symptoms appear."
        ),
    },
    "Acid Reflux": {
        "description": (
            "A digestive condition in which stomach acid flows back into the esophagus, "
            "causing irritation and a burning sensation."
        ),
        "associated_symptoms": [
            "Heartburn",
            "Chest discomfort",
            "Abdominal pain",
            "Bloating",
            "Sore throat",
        ],
        "general_guidance": (
            "Smaller meals and avoiding lying down right after eating may reduce discomfort. "
            "Seek immediate medical care for chest pain to rule out urgent cardiac causes."
        ),
    },
    "Bronchitis": {
        "description": (
            "Inflammation of the bronchial tubes that carry air to the lungs, often "
            "causing a persistent cough and mild chest discomfort."
        ),
        "associated_symptoms": [
            "Cough",
            "Shortness of breath",
            "Chest discomfort",
            "Fatigue",
            "Fever",
        ],
        "general_guidance": (
            "Rest and fluids support recovery. Seek prompt medical evaluation if you "
            "experience significant shortness of breath, wheezing, or high fever."
        ),
    },
    "Urinary Tract Infection": {
        "description": (
            "An infection in any part of the urinary system, commonly affecting the "
            "bladder and causing urinary discomfort or pelvic/back ache."
        ),
        "associated_symptoms": [
            "Frequent urination",
            "Abdominal pain",
            "Back pain",
            "Fever",
            "Fatigue",
        ],
        "general_guidance": (
            "Drink plenty of water and consult a healthcare provider for proper testing "
            "and evaluation, especially if fever or back pain is present."
        ),
    },
}


def get_condition_metadata(condition_name: str) -> dict:
    """Return educational metadata for a given condition name."""
    return CONDITION_DETAILS.get(
        condition_name,
        {
            "description": (
                "Educational information for this condition is currently limited. "
                "Please consult a qualified healthcare professional."
            ),
            "associated_symptoms": [],
            "general_guidance": "Consult a qualified healthcare professional for evaluation.",
        },
    )
