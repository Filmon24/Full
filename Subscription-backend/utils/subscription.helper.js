// utils/subscription.helper.js
// This replaces the Mongoose pre-save hook from subscription.models.js
// Call computeRenewalDate() before every prisma.subscription.create() or update()

/**
 * Calculates the renewalDate based on startDate + frequency.
 * Also determines whether the subscription should be marked inactive.
 *
 * @param {Object} data - Raw subscription input
 * @returns {Object} - data enriched with renewalDate and corrected status
 */
export const computeRenewalDate = (data) => {
    const renewalPeriods = {
        daily: 1,
        weekly: 7,
        monthly: 30,
        yearly: 365,
    };

    let renewalDate = data.renewalDate ? new Date(data.renewalDate) : null;

    // Auto-calculate renewalDate if not provided
    if (!renewalDate) {
        const startDate = new Date(data.startDate);
        const days = renewalPeriods[data.frequency];
        renewalDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
    }

    // Auto-set status to inactive if renewalDate has passed
    const status =
        renewalDate < new Date() ? "inactive" : (data.status ?? "active");

    return {
        ...data,
        renewalDate,
        status,
    };
};