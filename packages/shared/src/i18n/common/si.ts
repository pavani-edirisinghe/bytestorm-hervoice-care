import type { SharedTranslationResource } from "../types";

export const siCommonAndGlossary: Pick<
  SharedTranslationResource,
  "common" | "clinicalReviewGlossary"
> = {
  common: {
    appName: "HerVoice Care",
    back: "ආපසු",
    home: "මුල් පිටුව",
    close: "වසන්න",
    cancel: "අවලංගු කරන්න",
    open: "විවෘත කරන්න",
    done: "අවසන්",
    toDo: "කළ යුතු",
    remove: "ඉවත් කරන්න",
    add: "එක් කරන්න",
    send: "යවන්න",
    save: "සුරකින්න",
    loading: "පූරණය වෙමින්…",
    demoLabel: "නිදර්ශන අතුරුමුහුණත · සිමියුලේටඩ් දත්ත",
    simulatedPrototypeLocal: "නිදර්ශන ආදර්ශය · දේශීය භාවිතය පමණි",
    doctorWebView: "වෛද්‍ය වෙබ් දසුන",
    patientView: "රෝගී දසුන",
    quickExit: "ඉක්මන් පිටවීම",
    helpAndPhrasesAria: "උදව් සහ සායනික වාක්‍ය",
    languageNames: {
      en: "ඉංග්‍රීසි",
      si: "සිංහල",
      ta: "දෙමළ",
    },
    languageNativeLabels: {
      en: "English",
      si: "සිංහල",
      ta: "தமிழ்",
    },
    communicationSupports: {
      written: {
        title: "ලිඛිත පණිවිඩ",
        caption: "ඔබේ වේගයෙන් කියවා පිළිතුරු දෙන්න.",
      },
      visual: {
        title: "දෘශ්‍ය රූප සහ පියවර",
        caption: "රූප සහ ලිඛිත පියවර භාවිතා කරන්න.",
      },
      interpreter: {
        title: "සංඥා භාෂා පරිවර්තක",
        caption: "සායනයෙන් පරිවර්තකයෙකු ඉල්ලන්න.",
      },
    },
    sections: {
      basics: "මූලික තොරතුරු",
      symptoms: "රෝග ලක්ෂණ",
      medicines: "ඖෂධ සහ අසාත්මිකතා",
      history: "වෛද්‍ය ඉතිහාසය",
      privateNotes: "පෞද්ගලික සටහන්",
    },
    shareDurations: {
      min30: "මිනිත්තු 30",
      hour1: "පැය 1",
      hour2: "පැය 2",
      untilEnd: "හමුව අවසන් වන තුරු",
    },
    statuses: {
      completed: "සම්පූර්ණයි",
      checkedIn: "පැමිණ ඇත",
      scheduled: "වෙන්කර ඇත",
      inConsultation: "උපදේශනයේ",
      waiting: "රැඳී සිටී",
    },
    checkingSessionDoctor: "සායන සැසිය සත්‍යාපනය කරමින්…",
    checkingSessionPatient: "සැසිය පරීක්ෂා කරමින්…",
    checkingSessionAdmin: "සායන පරිපාලක සැසිය සත්‍යාපනය කරමින්…",
    sessionExpired: "ඔබේ සැසිය කල් ඉකුත් වී ඇත. කරුණාකර නැවත පිවිසෙන්න.",
  },
  clinicalReviewGlossary: {
    reviewNoticeBanner:
      "සායනික සමාලෝචනය අවශ්‍යයි: මෙම සිංහල වෛද්‍ය සහ කැමැත්ත පාඨ වෛද්‍ය අනුමැතිය සඳහා සකස් කළ කෙටුම්පත් පරිවර්තන වේ.",
    localizationSafetyNotice:
      "මෙම භාෂා පරිවර්තනය සුදුසුකම් ලත් සංඥා භාෂා පරිවර්තකයෙකු හෝ සහතික කළ වෛද්‍ය පරිවර්තනයක් වෙනුවට ආදේශ නොවේ.",
    showMeNotConsentTitle: "මෙය වෛද්‍ය කැමැත්තක් (consent) නොවේ.",
    showMeNotConsentBadge: "තේරුම් ගත්තා (Show-Me පරීක්ෂාව පමණි · වෛද්‍ය කැමැත්ත නොවේ)",
    showMeNotConsentDetail:
      "Show-Me පරීක්ෂාවෙන් තහවුරු වන්නේ සරල භාෂාවෙන් පැහැදිලි වීම පමණි. එය දැනුවත් වෛද්‍ය කැමැත්තක් හෝ සංඥා භාෂා පරිවර්තකයෙකු වෙනුවට නොගනී.",
    showMeNotConsentPlain:
      "Show-Me පරීක්ෂාව සරල භාෂා අවබෝධය පමණක් තහවුරු කරයි.",
    privateNotesNeverShared:
      "පෙරනිමියෙන් අගුළු දමා ඇත · පෞද්ගලික සටහන් Visit Pass හරහා බෙදා නොගැනෙන අතර කිසිවිටෙක වෛද්‍යවරයාට නොයවයි.",
    privateSymptomsNeverShared:
      "රෝග ලක්ෂණ බෙදාගැනීම සක්‍රීය වුවද, පෞද්ගලික ලෙස සලකුණු කළ රෝග ලක්ෂණ කිසිවිටෙක බෙදා නොගැනේ.",
    patientControlledSharingSummary:
      "රෝගියා විසින් පාලනය කරන බෙදාගැනීම: රෝගියා අනුමත කළ තොරතුරු පමණක් විවෘත කරන්න.",
    privateMomentIdentityHidden:
      "මෙම පණිවිඩයේ ඔබේ නම හෝ හේතුව නොපෙන්වයි. (නිදර්ශන ඉල්ලීම)",
    privateMomentNeverAskWhy:
      "අනෙක් අයට නිශ්ශබ්දව පිටතට යාමට කියන්න. හේතුව කිසිවිටෙක නොඅසන්න.",
    safetyNeverInSharedSummary: "මෙය කිසිවිටෙක බෙදාගත් සාරාංශයේ නොපෙන්වයි.",
    safetySafeProtocol:
      "ක්‍රමවේදය: රෝගියා නිශ්ශබ්දව සන්සුන් කර, ලිඛිත/දෘශ්‍ය ක්‍රම සූදානම්ව තබා, ඉදිරියට යාමට පෙර කාලය දෙන්න.",
    safetyUnsureProtocol:
      "ක්‍රමවේදය: කාමරය පෞද්ගලිකව තබන්න. විස්තර බල නොකර ලිඛිත පැහැදිලි කිරීමක් හෝ පරිවර්තකයෙකු ලබා දෙන්න.",
    safetyHelpProtocol:
      "ක්‍රමවේදය: රෝගියා උදව් ඉල්ලා ඇත. රෝගියා සමඟ තනිව රැඳී සිට, සරල ලිඛිත කාඩ්පත් භාවිතා කර සායනික ආරක්ෂණ පියවර අනුගමනය කරන්න.",
    examConsentCanChangeMind: "ඇයට ඕනෑම වේලාවක ඇගේ තීරණය වෙනස් කළ හැකිය.",
    examConsentAskBeforeTouch:
      "ස්පර්ශ කිරීමට පෙර සෑම මෘදු පියවරක්ම පැහැදිලිව දන්වන්න. රෝගියා ඉල්ලුවහොත් වහාම නවතන්න.",
    examConsentStopMeansStop:
      "පරීක්ෂාව නතර කරන ලදී — STOP ලැබුණි. ශාරීරික පරීක්ෂාව නවතා රෝගියා සුවපහසු වූ විට ලිඛිතව විමසන්න.",
    examConsentYesOption: "ඔව්",
    examConsentWaitOption: "රැඳෙන්න",
    examConsentStopOption: "නවතන්න",
    careWarningRedFlagsTitle: "මෙම ලක්ෂණ ඇත්නම් නැවත එන්න හෝ අමතන්න",
    careWarningRedFlagsBody:
      "වේදනාව වැඩි වන්නේ නම් · ඔබට උණ ඇත්නම් · කෑම බීම ගැනීමට නොහැකි නම්",
    emergencyNotConnectedNotice:
      "නිදර්ශන පෙරදසුන පමණි · හදිසි සේවා හෝ සජීවී සායන සම්බන්ධතාවක් නොමැත.",
  },
};
