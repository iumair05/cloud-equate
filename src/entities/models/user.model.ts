/**
 * Information about the currently signed up user.
 */
 export type UserInfo = {
    /**
     * User's full name
     */
    name: string

    firstName: string

    lastName: string
    /**
     * User's company email
     */
    email: string
    /**
     * Job title at the user's company
     */
    jobTitle: string
    /**
     * Name of the company the quote is for
     */
    companyName: string
    /**
     * If the user would like to receive other offer emails
     */
    receiveOffers: boolean
    /**
     * Agreement terms
     */
    agreeToTerms:boolean
  }