function normalizeText(text) {
    if (!text) return '';

    return text
        .toString()
        .toLowerCase()
        .replace(/[.,;:!?(){}\[\]"'«»]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function parseRequirements(requirementsText) {
    if (!requirementsText) return [];

    return requirementsText
        .split(',')
        .map(item => normalizeText(item))
        .filter(item => item.length > 0);
}

function calculateRecruitMatch(recruit, militaryData, healthData, position) {
    const recruitText = normalizeText(`
        ${recruit.education || ''}
        ${recruit.specialty || ''}
        ${recruit.work_experience || ''}
        ${recruit.military_experience || ''}
        ${recruit.driver_categories || ''}
        ${recruit.transport_experience || ''}
        ${recruit.skills || ''}
        ${recruit.computer_skills || ''}
        ${recruit.languages || ''}
        ${recruit.desired_position || ''}
        ${recruit.additional_info || ''}

        ${militaryData?.accounting_category || ''}
        ${militaryData?.rank_name || ''}
        ${militaryData?.vos_code || ''}
        ${militaryData?.military_specialty || ''}
        ${militaryData?.vlk_resolution || ''}

        ${healthData?.general_health_status || ''}
        ${healthData?.fitness_level || ''}
        ${healthData?.medical_notes || ''}
    `);

    const requirements = parseRequirements(position.requirements);

    const matched = [];
    const missing = [];

    requirements.forEach(requirement => {
        if (recruitText.includes(requirement)) {
            matched.push(requirement);
        } else {
            missing.push(requirement);
        }
    });

    const percent = requirements.length > 0
        ? (matched.length / requirements.length) * 100
        : 0;

    return {
        percent: Number(percent.toFixed(2)),
        matched,
        missing,
        total_requirements: requirements.length,
        matched_count: matched.length
    };
}

module.exports = {
    normalizeText,
    parseRequirements,
    calculateRecruitMatch
};