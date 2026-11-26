import type { SharedTranslationResource } from "../types";

export const taCommonAndGlossary: Pick<
  SharedTranslationResource,
  "common" | "clinicalReviewGlossary"
> = {
  common: {
    appName: "HerVoice Care",
    back: "பின்",
    home: "முகப்பு",
    close: "மூடு",
    cancel: "ரத்து செய்",
    open: "திற",
    done: "முடிந்தது",
    toDo: "செய்ய வேண்டும்",
    remove: "நீக்கு",
    add: "சேர்",
    send: "அனுப்பு",
    save: "சேமி",
    loading: "ஏற்றப்படுகிறது…",
    demoLabel: "மாதிரி இடைமுகம் · உருவகப்படுத்தப்பட்ட தரவு",
    simulatedPrototypeLocal: "மாதிரி வடிவம் · உள்ளூர் பயன்பாட்டிற்கு மட்டும்",
    doctorWebView: "மருத்துவர் வலை பார்வை",
    patientView: "நோயாளர் பார்வை",
    quickExit: "விரைவு வெளியேற்றம்",
    helpAndPhrasesAria: "உதவி மற்றும் மருத்துவமனை வாக்கியங்கள்",
    languageNames: {
      en: "ஆங்கிலம்",
      si: "சிங்களம்",
      ta: "தமிழ்",
    },
    languageNativeLabels: {
      en: "English",
      si: "සිංහල",
      ta: "தமிழ்",
    },
    communicationSupports: {
      written: {
        title: "எழுத்து செய்திகள்",
        caption: "உங்கள் வேகத்தில் படித்து பதிலளிக்கவும்.",
      },
      visual: {
        title: "காட்சிப் படங்கள் மற்றும் படிகள்",
        caption: "படங்கள் மற்றும் எழுத்து படிகளைப் பயன்படுத்தவும்.",
      },
      interpreter: {
        title: "சைகை மொழிபெயர்ப்பாளர்",
        caption: "மருத்துவமனையில் மொழிபெயர்ப்பாளரைக் கோருங்கள்.",
      },
    },
    sections: {
      basics: "அடிப்படைத் தகவல்கள்",
      symptoms: "அறிகுறிகள்",
      medicines: "மருந்துகள் மற்றும் ஒவ்வாமைகள்",
      history: "மருத்துவ வரலாறு",
      privateNotes: "தனிப்பட்ட குறிப்புகள்",
    },
    shareDurations: {
      min30: "30 நிமிடங்கள்",
      hour1: "1 மணி நேரம்",
      hour2: "2 மணி நேரம்",
      untilEnd: "சந்திப்பு முடியும் வரை",
    },
    statuses: {
      completed: "முடிந்தது",
      checkedIn: "வந்துள்ளார்",
      scheduled: "திட்டமிடப்பட்டது",
      inConsultation: "ஆலோசனையில்",
      waiting: "காத்திருக்கிறார்",
    },
    checkingSessionDoctor: "மருத்துவமனை அமர்வைச் சரிபார்க்கிறது…",
    checkingSessionPatient: "அமர்வைச் சரிபார்க்கிறது…",
    checkingSessionAdmin: "மருத்துவமனை நிர்வாகி அமர்வைச் சரிபார்க்கிறது…",
    sessionExpired: "உங்கள் அமர்வு காலாவதியாகிவிட்டது. மீண்டும் உள்நுழையவும்.",
  },
  clinicalReviewGlossary: {
    reviewNoticeBanner:
      "மருத்துவ மதிப்பாய்வு தேவை: இந்த தமிழ் மருத்துவ மற்றும் சம்மத வாக்கியங்கள் மருத்துவர் ஒப்புதலுக்காக உருவாக்கப்பட்ட வரைவு மொழிபெயர்ப்புகள் ஆகும்.",
    localizationSafetyNotice:
      "இந்த மொழி ஆதரவு தகுதிவாய்ந்த சைகை மொழிபெயர்ப்பாளருக்கோ அல்லது சான்றளிக்கப்பட்ட மருத்துவ மொழிபெயர்ப்புக்கோ மாற்றாகாது.",
    showMeNotConsentTitle: "இது மருத்துவ சம்மதம் (consent) அல்ல.",
    showMeNotConsentBadge: "புரிந்தது (Show-Me சரிபார்ப்பு மட்டும் · மருத்துவ சம்மதம் அல்ல)",
    showMeNotConsentDetail:
      "Show-Me சரிபார்ப்பு எளிய மொழி புரிதலை மட்டுமே உறுதிப்படுத்துகிறது. இது அறிந்த மருத்துவ சம்மதத்துக்கோ சைகை மொழிபெயர்ப்பாளருக்கோ மாற்றாகாது.",
    showMeNotConsentPlain:
      "Show-Me சரிபார்ப்பு எளிய மொழி புரிதலை மட்டுமே உறுதிப்படுத்துகிறது.",
    privateNotesNeverShared:
      "இயல்பாகவே பூட்டப்பட்டுள்ளது · தனிப்பட்ட குறிப்புகள் Visit Pass மூலம் பகிரப்படாது மற்றும் மருத்துவருக்கு அனுப்பப்படாது.",
    privateSymptomsNeverShared:
      "அறிகுறிகள் பகிர்தல் இயக்கப்பட்டிருந்தாலும், தனிப்பட்டதாகக் குறிக்கப்பட்ட அறிகுறிகள் ஒருபோதும் பகிரப்படாது.",
    patientControlledSharingSummary:
      "நோயாளர் கட்டுப்படுத்தும் பகிர்வு: நோயாளர் அனுமதித்தவற்றை மட்டும் திறக்கவும்.",
    privateMomentIdentityHidden:
      "இந்தச் செய்தி உங்கள் பெயரையோ காரணத்தையோ காட்டாது. (மாதிரி கோரிக்கை)",
    privateMomentNeverAskWhy:
      "மற்றவர்களை அமைதியாக வெளியே காத்திருக்கச் சொல்லுங்கள். காரணத்தைக் கேட்காதீர்கள்.",
    safetyNeverInSharedSummary: "இது பகிரப்பட்ட சுருக்கத்தில் ஒருபோதும் தோன்றாது.",
    safetySafeProtocol:
      "வழிமுறை: நோயாளருக்கு அமைதியாக ஆறுதல் அளித்து, எழுத்து/காட்சி வழிகளைத் தயாராக வைத்து, தொடரும் முன் நேரம் கொடுங்கள்.",
    safetyUnsureProtocol:
      "வழிமுறை: அறையைத் தனிமையாக வைத்திருங்கள். விவரங்களை வற்புறுத்தாமல் எழுத்து விளக்கம் அல்லது மொழிபெயர்ப்பாளரை வழங்குங்கள்.",
    safetyHelpProtocol:
      "வழிமுறை: நோயாளர் உதவி கோரியுள்ளார். நோயாளருடன் தனியாக இருந்து, எளிய எழுத்து அட்டைகளைப் பயன்படுத்தி பாதுகாப்பு நடவடிக்கைகளைப் பின்பற்றவும்.",
    examConsentCanChangeMind: "அவர் எப்போது வேண்டுமானாலும் தன் முடிவை மாற்றலாம்.",
    examConsentAskBeforeTouch:
      "தொடுவதற்கு முன் ஒவ்வொரு மென்மையான படியையும் தெளிவாக விளக்கவும். நோயாளர் கேட்டால் உடனே நிறுத்தவும்.",
    examConsentStopMeansStop:
      "பரிசோதனை நிறுத்தப்பட்டது — STOP பெறப்பட்டது. உடல் பரிசோதனையை நிறுத்தி நோயாளர் சௌகரியமாக இருக்கும்போது எழுத்தில் விசாரிக்கவும்.",
    examConsentYesOption: "ஆம்",
    examConsentWaitOption: "காத்திருங்கள்",
    examConsentStopOption: "நிறுத்து",
    careWarningRedFlagsTitle: "இவை இருந்தால் மீண்டும் வாருங்கள் அல்லது அழைக்கவும்",
    careWarningRedFlagsBody:
      "வலி அதிகமானால் · உங்களுக்கு காய்ச்சல் வந்தால் · உணவு அல்லது தண்ணீர் எடுக்க முடியாவிட்டால்",
    emergencyNotConnectedNotice:
      "மாதிரி முன்னோட்டம் மட்டும் · அவசர சேவையோ நேரடி மருத்துவமனை தொடர்போ இணைக்கப்படவில்லை.",
  },
};
