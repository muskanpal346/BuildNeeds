
const OFFICIAL_SOURCES = {
  fssai: 'https://fssai.gov.in/business/licensing',
  dpiit: 'https://www.startupindia.gov.in/content/sih/en/startupgov/startup_recognition_page.html',
  udyam: 'https://udyamregistration.gov.in/',
  dpdp: 'https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa',
}

export function generateComplianceRecommendations(profile) {
  const recommendations = []

  // 1. FSSAI
  if (profile.foodBusiness === 'yes' || profile.category === 'food') {
    recommendations.push({
      id: 'fssai',
      title: 'FSSAI Registration or Licence',
      classification: 'Mandatory',
      reason:
        'Food businesses in India generally need FSSAI registration or a licence.',
      whenApplies:
        'When your business prepares, manufactures, stores, distributes or sells food.',
      nextStep:
        'Check the applicable registration or licence category for your food business.',
      documents: [
        'Identity and address proof',
        'Business details',
        'Premises information',
        'Activity-specific documents',
      ],
      officialSource: OFFICIAL_SOURCES.fssai,
      sourceName: 'Food Safety and Standards Authority of India',
      reviewedOn: '26 November 2026',
    })
  }

  // 2. DPIIT Startup Recognition
  if (profile.structure !== 'not_registered') {
    recommendations.push({
      id: 'dpiit',
      title: 'DPIIT Startup Recognition',
      classification: 'Recommended',
      reason:
        'Eligible startups can apply for recognition under the Startup India initiative.',
      whenApplies:
        'If your registered entity meets the applicable entity, age, turnover and innovation or scalability criteria.',
      nextStep:
        'Check eligibility and apply through the National Single Window System.',
      documents: [
        'Certificate of incorporation or registration',
        'Business description',
        'Information about innovation or scalability',
        'Supporting documents',
      ],
      officialSource: OFFICIAL_SOURCES.dpiit,
      sourceName: 'Startup India / DPIIT',
      reviewedOn: '26 November 2026',
    })
  }

  // 3. Udyam / MSME
  recommendations.push({
    id: 'udyam',
    title: 'Udyam / MSME Registration',
    classification: 'Recommended',
    reason:
      'Eligible micro, small and medium enterprises can register on the official Udyam portal.',
    whenApplies:
      'If your enterprise meets the applicable MSME investment and turnover classification.',
    nextStep:
      'Check your MSME classification and consider free registration on the official portal.',
    documents: [
      'Aadhaar details of the proprietor or authorised signatory',
      'PAN details',
      'Business information',
    ],
    officialSource: OFFICIAL_SOURCES.udyam,
    sourceName: 'Ministry of MSME',
    reviewedOn: '26 November 2026',
  })

  // 4. Digital Personal Data Protection
  if (
    profile.personalData === 'yes' ||
    profile.personalData === 'unsure'
  ) {
    recommendations.push({
      id: 'dpdp',
      title: 'Digital Personal Data Protection Readiness',
      classification: 'Conditional',
      reason:
        'Your business may process digital personal data belonging to individuals.',
      whenApplies:
        'When the applicable provisions of the DPDP Act and Rules cover your data-processing activities.',
      nextStep:
        'Review your data collection, privacy notice, consent process, security and applicable commencement dates.',
      documents: [
        'Privacy notice',
        'Data collection records',
        'Consent records where applicable',
        'Data protection and security procedures',
      ],
      officialSource: OFFICIAL_SOURCES.dpdp,
      sourceName: 'Ministry of Electronics and Information Technology',
      reviewedOn: '26 November 2026',
    })
  }

  // 5. Trademark
  if (profile.brand === 'yes' || profile.brand === 'unsure') {
    recommendations.push({
      id: 'trademark',
      title: 'Trademark Protection',
      classification: 'Recommended',
      reason:
        'Trademark registration can help protect a distinctive business name, logo or brand.',
      whenApplies:
        'When you want to protect a brand used for your products or services.',
      nextStep:
        'Search for similar existing trademarks before considering an application.',
      documents: [
        'Proposed brand name or logo',
        'Applicant details',
        'Description of goods or services',
      ],
      officialSource: 'https://ipindia.gov.in/',
      sourceName: 'Office of the Controller General of Patents, Designs and Trade Marks',
      reviewedOn: '26 November 2026',
    })
  }

  // 6. Patent
  if (profile.invention === 'yes' || profile.invention === 'unsure') {
    recommendations.push({
      id: 'patent',
      title: 'Patent Assessment',
      classification: 'Optional',
      reason:
        'A potentially new technical invention may be eligible for patent protection.',
      whenApplies:
        'If the invention meets applicable patentability requirements, including novelty and inventive step.',
      nextStep:
        'Consider a prior-art search and professional patentability assessment before public disclosure.',
      documents: [
        'Technical description',
        'Drawings or diagrams, if applicable',
        'Details of how the invention works',
      ],
      officialSource: 'https://ipindia.gov.in/',
      sourceName: 'Indian Patent Office',
      reviewedOn: '26 November 2026',
    })
  }

  return recommendations
}
