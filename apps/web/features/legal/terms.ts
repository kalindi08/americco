export const termsSource =
  "docs/TERMS & CONDITIONS AMERICCO HOLIDAYS PVT LTD.pdf";

export const paymentSchedule = [
  ["180 days", "20,000 per person Partial-refundable"],
  ["120 days", "35% of holiday cost"],
  ["90 days", "60% of holiday cost"],
  ["30 days", "100% of holiday cost"],
] as const;

export type TermsBlock =
  { type: "p"; text: string } | { type: "ul"; items: string[] };

export type TermsSection = {
  id: string;
  title: string;
  blocks: TermsBlock[];
};

export const termsSections: TermsSection[] = [
  {
    id: "package-terms",
    title: "Terms & Conditions",
    blocks: [
      {
        type: "p",
        text: "All packages are subject to applicable Terms & Conditions. By making a payment, the customer confirms acceptance of all applicable terms and conditions.",
      },
    ],
  },
  {
    id: "booking-cancellation",
    title: "Booking and cancellation policy",
    blocks: [
      {
        type: "ul",
        items: [
          "Above payment policy is subject to change during peak seasons.",
          "Passports should be valid for a minimum of 6 months from the date of travel (9 months in case of Malaysia).",
          "PAN card copies are required in case of cash payments of INR 50,000 or above per booking.",
          "In case you reserve your booking by paying INR 20,000 (international), the same will be Partial-refundable, in case you do not pay the remaining amount or cancel your holiday.",
          "Final vouchers can only be issued once Americco Holiday has received full payment.",
          "The booking is deemed cancelled if full payment is not received in less than 30 days prior to departure.",
          "For Air Tickets issued / blocked within the time limit of Charter Aircraft: Full INR component to be collected before issuance, else price will be subject to change.",
          "The customer hereby agrees that customized package is as per his/her will and choice. No claim on the combination, price of package, category and type of service shall be entertained by Americco Holiday.",
          "The booking of the final combined package shall be subject to availability.",
          "Final price is as per inclusions selected by the customers. In case, the customer has changed any component, the same will be updated in price. Customers’ final confirmation will have exact components which were selected and reviewed by the customer while booking the package.",
          "Final price of the same package combination may vary from time to time and shall not be fixed. Any claims on the package price shall not be entertained.",
          "Service taxes are added as per government rules in the final price before the final payment.",
          "The package price doesn’t include special dinner or mandatory charges levied by the hotels especially during New Year and Christmas or any special occasions.",
          "The prices shown in the beginning is per person and is considered to be sharing a room. i.e. INR 30,000 per person means 2 adults going together and sharing the same room for an entire trip, hence the total cost will be 30,000*2 + service taxes as per government rules.",
          "The package offers flexible payment rules depending upon the advance purchase period or the inclusions. However, at times because of dynamic airline prices or peak season, we may ask you to furnish a higher amount before we start issuing the final vouchers.",
          "The prices displayed have been calculated as per the rate prevailing at the time of product development. The Company reserves the right to amend the prices in case of currency fluctuations, changes in the various gross rates of exchange and/or fuel costs, special/high season charge levied by the suppliers, hike in the airline/rail charges before the date of departure and to surcharge accordingly. All such increases in price must be paid in full before the departure by the client. Any Visa cost fluctuations will have to be borne by the passenger.",
        ],
      },
    ],
  },
  {
    id: "general",
    title: "General terms and conditions",
    blocks: [
      {
        type: "ul",
        items: [
          "Rates are valid only for Indian Nationals, for any other nationality, please speak to our tour experts.",
          "Americco Holiday is engaged in the business of organizing travel and holidays and does not control or operate any airline, neither own or control any shipping company, coach or coach company, hotel, transport, restaurant, kitchen caravan or any other facility or service. Americco Holiday shall not be responsible for any delay, improper service provided by any agency, airline, transport, hotel, any provider of services, for any injury, death, loss or damage which is caused by the act or default of the management or employees of any hotel, airlines, shipping companies, coach owners /coach operators /tour operators who are Americco Holiday' s independent contractors.",
          "We request all the customers to review travel warnings, announcements, advisories and prohibitions issued by the relevant authorities and governments prior to confirming their international bookings with Americco Holiday. By offering travel products for particular destinations, Americco Holiday does not warrant that travel to such areas is advisable or without risk. Americco Holiday is not liable for damages or losses that may result from travel to such destinations.",
          "Americco Holiday reserves the right to amend, alter, vary or withdraw any holiday package without any prior notice.",
          "The taxes mentioned in the holiday packages are subject to revision in case of any change.",
          "All the customers are strongly recommended to check and verify their booking thoroughly once they receive the e-mail confirmation from Americco Holiday. Please contact our travel experts if there is any incorrect or incomplete information, which needs to be altered or changed. In case of any changes or amendments, certain elements of the holiday package are non-refundable. Americco Holiday cannot be held responsible if inaccuracies are not notified by the passenger within 1 day of sending out the booking confirmation.",
          "The images used in the holiday package on our website are for representational purpose only.",
          "Americco Holiday has taken due care and responsibility to verify and check all information on its website at the time of compilation. However, as this information is supplied by authorized tour/cruise operators, accommodation and other service providers in our travel packages. Americco Holiday accepts no responsibility for any inaccurate description or inaccuracy mentioned in the package or on the website.",
        ],
      },
    ],
  },
  {
    id: "offers",
    title: "Offers",
    blocks: [
      {
        type: "ul",
        items: [
          "If you are using an offer while making the booking, then the same will be subject to terms and conditions of the offer. Offers cannot be clubbed with any other offer on Americco Holiday.",
          "Americco Holiday has the right to amend/withdraw an offer at any time without prior intimation.",
          "In case of any dispute, decision of Americco Holiday will be final and binding.",
        ],
      },
    ],
  },
  {
    id: "communication",
    title: "Communication",
    blocks: [
      {
        type: "ul",
        items: [
          "Any communication directed at the address or made through/on the contact details such as e-mail id, cell phone/telephone no. /fax no. of the customer as disclosed in the booking communication or made to the travel agent through whom the customer has made the bookings with the company shall be deemed to have been communicated to and received by the customer. The Company shall not be responsible for any error on part of mode of communication or the Travel Agent in this regard.",
          "Americco Holiday reserves the right to call you back on the contact number shared by you on the website.",
          "By providing your personal information on our website or over the telephone to our travel experts, you consent to the collection, storage and processing of your personal information by Americco Holiday. Some information and e-mails sent to Americco Holiday by customers may be used as testimonials but no e-mail address or contact details will be displayed with the same.",
        ],
      },
    ],
  },
  {
    id: "tour-policy",
    title: "Tour policy",
    blocks: [
      {
        type: "ul",
        items: [
          "All services will be as per those specified / confirmed and paid for as per Service Vouchers. If you avail any service which is not included in the Holiday package or get yourself upgraded, then the payment for the same will have to be cleared by you directly. Please note that, porterage, tips, gratuities, room service, laundry, excess baggage charge, á la carte meals, alcoholic beverages and soft drinks, paid toilets etc. are not included unless specifically mentioned as included.",
          "All the holiday packages listed on Americco Holiday are mentioned with their hub cities. Passengers starting their tour from hubs other than those mentioned in the inclusion of the package may be required to pay a supplement cost to travel to and from the hub city.",
          "All international holiday packages are priced on an estimated Rate of Exchange (RoE). The passenger will be charged the RoE as per the date of payment of the holiday package.",
          "Any change in airline fare, visa fees and taxes could result in change of the final holiday package cost.",
          "Single passenger or passengers travelling in uneven number in a group are required to take a single room. In this case, the passenger needs to pay an additional cost. In case of fixed departures, if Americco Holiday is unable to find a companion for the passenger in uneven numbers, additional single room supplement may be applicable.",
          "Under no circumstances shall Americco Holiday re-conduct a tour. No refund will be provided for the unutilized services.",
          "Preponing or postponing a confirmed tour may result in supplement cost.",
          "The holiday package cost might fluctuate during peak dates, due to festivals or holidays or other high occupancy dates.",
          "In case of holiday packages where a minimum number of passengers have been indicated by the passenger, any increase or decrease in the number of passengers may result in change of the total holiday package cost.",
        ],
      },
    ],
  },
  {
    id: "itinerary-changes",
    title: "Itinerary changes",
    blocks: [
      {
        type: "ul",
        items: [
          "The itinerary may be modified based on various factors like maintenance of historical monuments, museums, major events like sports conventions, religious festivals, etc. Americco Holiday reserves the right to change the departure date or cancel a departure due to unforeseen reasons and will not take any responsibility for any ticket of the customer which they may have purchased in advance for sector within India or abroad.",
          "Individuals are responsible for the adherence of time at all stages of the tour. In the event that a customer misses on any part of the sightseeing tour or any such tour due to delay on his part, he will not be entitled to claim refund of the same.",
          "The company shall not accept any liability or responsibility for any damages, loss, baggage loss, injury, accident, death, breakdown, or irregularity, which may occur in carrying out the tour arrangement, weather conditions, strikes, war, quarantine and any other cause whatsoever and all such loss or expense must be borne by the passengers. Americco Holiday reserves the right to claim any additional expenses incurred due to delay or changes in schedules of train, flight, bus, ship or other services.",
          "Americco Holiday further reserves the right to amend, alter, vary or withdraw any particular departure; excursions advertised or substitute a hotel of similar category if deemed necessary. For the convenience of our customers, we will sometimes amend / alter the itinerary, however all services will remain the same.",
        ],
      },
    ],
  },
  {
    id: "booking-terms",
    title: "Booking terms",
    blocks: [
      {
        type: "ul",
        items: [
          "The holiday packages listed on Americco Holiday are only proposed holiday itinerary. Americco Holiday does not hold any confirmed reservations of the travel products in such itineraries. The same is subject to availability at the time of booking. Even the tour cost might change based on the actual availability of the travel services included in the tour.",
          "Your booking request will be processed for confirmation of prices and availability of services as requested by you. Only after confirmation about the prices and availability received from you, Americco Holiday will be bound to provide you the requested service subject to you making full payment and complying with Terms & Conditions.",
          "Itinerary timings in the tour are approximate and may be subject to change.",
          "Holiday packages including the airfare might change as per the airfare structure of the airline during the time of booking. The total fare may go up due to an increase in the fuel price, change in government regulations, taxes and other costs which are not in control of Americco Holiday.",
          "If it is deemed, Americco Holiday may sometimes amend the itinerary for the convenience and safety of the passengers. However, in such cases, Americco Holiday will ensure that all the services remain the same. If the itinerary is altered or changed, the same will be communicated to the passenger before the booking or before the departure of the tour, whichever is first.",
          "Transfers and sightseeing on SIC basis means transport through a comfortable coach/bus/van depending on the total number of passengers travelling with you on that same tour. Please note that Americco Holiday will be putting together all the passengers arriving around the same time and dropping them at their respective hotels. You may talk to our holiday experts for private transfers/ transport facility, which will be made available at an additional cost.",
          "Americco Holiday, if deemed, may change, postpone or delay the date of departure or conclusion of the tour or amend the travel route due to some unprecedented reasons like inclement weather, snow conditions, political restrictions or any other cause. In the event of such changes/delays, Americco Holiday will not be liable for any refund of tour price (in whole or in part) or other compensation for any injury, loss or damage.",
          "Americco Holiday is not liable if an airline cancels, reschedules, or delays a flight for any given reason. If the passenger has purchased air ticket through Americco Holiday, we will try to assist in making new arrangements provided the passenger has not already checked-in with the airline for the onward flight segment. In such cases, the fare difference amount will need to be borne by the passenger.",
          "Americco Holiday will assist with all the special requests by passengers on the tour such as special meals, preferred seats, wheelchairs and other requirements at all points of time and also arrange to send the confirmation for the same from the relevant service provider. However, if on a tour the relevant service is not provided/ available despite the pre-booking request by Americco Holiday, then in such case, Americco Holiday will not be liable for any damages or additional cost.",
          "Independent activities chosen by the passenger shall not be arranged by Americco Holiday during the tour. However, Americco Holiday may, depending on the tour course, arrange such activities under separate conditions at an additional cost.",
          "Americco Holiday may refuse passenger participation if it determines that he/she threatens to embarrass, create inconvenience or interfere with the collective activities of other tour participants.",
          "If the passenger makes his/her own flight arrangement, Americco Holiday will not be liable for any loss resulting from flight cancellation/delays/changes in international gateways, itineraries or travel dates. Americco Holiday recommends that passenger should not purchase airline tickets with high penalty charges for changes/amendments.",
          "During local and national holidays, on special events, peak seasons, on long weekends, and during religious occasions, entry to certain facilities such as churches, restaurants, hotels, shopping malls, markets, and museums may be limited or not available. In such cases, alternatives will be offered where ever possible. Americco Holiday will not be liable for any closures, necessary itinerary changes or curtailments on the tour for any reason.",
        ],
      },
    ],
  },
  {
    id: "additional-cost",
    title: "Additional cost",
    blocks: [
      {
        type: "ul",
        items: [
          "The passenger shall pay the expenses incurred when he/she requests for a personal accompaniment/tour guide service for purposes like guided shopping, extended city tour, etc.",
          "All personal extras such as laundry, room service, alcohol, minibar, telephone bills, pre-paid or post-paid SIM cards etc. will be on direct payment basis by the traveller to the service provider and Americco Holiday will not be liable for the same at any point of time.",
          "Cost arising from a passenger’s illness and injury, the return of lost baggage, articles/valuables left behind owing to personal negligence as well as changes incurred by independent activity will be borne by the passenger.",
          "Passenger will be charged extra for any upgrade in accommodation or flight services.",
          "Additional cost may need to be incurred by the passenger, if he/she wishes to change a meal plan voluntarily from the plan mentioned in the holiday package.",
          "Passengers will be charged extra for extended hotel stay(s).",
          "The prices displayed on the website or quoted by our travel experts have been calculated as per the rate prevailing at the time of product development. The Company reserves the right to amend the prices in case of currency fluctuations, changes in the various gross rates of exchange, and/or fuel costs, special/high season charge levied by the suppliers, hike in the airline/rail charges before the date of departure and surcharge accordingly. All such increases in price must be paid in full before the departure by the Client. Any Visa cost fluctuations will have to be borne by the passenger.",
          "Passengers will be charged extra for any additional cost incurred on the account of visa related services or any additional services, if any requested, by the relevant consulate.",
          "Guaranteed early check-in or late check-out if requested at any hotel by the passenger will be at a supplement cost which the passenger needs to bear.",
        ],
      },
    ],
  },
  {
    id: "amendments",
    title: "Amendments",
    blocks: [
      {
        type: "ul",
        items: [
          "After confirming the holiday package booking, passengers can amend/change their booking like travel dates, accommodation category or travel arrangements by sending an e-mail Americcoholidays@gmail.com/info@americcoholidays.com",
          "For any amendments/change in flight bookings, Americco Holiday will follow the respective flight terms and conditions.",
          "Similarly, for any amendments and changes in the holiday package bookings, Americco Holiday will follow the cancellation policy of the hotel and the land service providers involved in the booking process.",
          "A service amendment fee may be chargeable once the booking is confirmed. The amendment fee varies as per the travel arrangement service.",
          "No amendment requests will be accepted 15 days before the departure.",
          "All costs incurred due to amendment of any of the above issues, will be borne by the individual himself / herself.",
        ],
      },
    ],
  },
  {
    id: "cancellation",
    title: "Cancellation policy",
    blocks: [
      {
        type: "ul",
        items: [
          "After confirming a holiday package, the passenger can cancel or amend their booking by sending an e-mail to us at Americcoholidays@gmail.com/info@americcoholidays.com. In case, the passenger is sending an e-mail to cancel the holiday booking, it should be done at least 7 working days prior to the scheduled departure.",
          "Cancellation fees may also apply for any additional services, including extra night accommodations, independent services provided by Americco Holiday and optional excursions reserved prior to, during, and after the tour.",
          "For any cancellations in flight bookings, Americco Holiday will follow the respective flight terms and conditions. Similarly, for any cancellations in the Holiday package bookings, Americco Holiday will follow the cancellation policy of the hotel and the land service providers involved in the booking process.",
          "In the event that the tour is cancelled by our local associate, cancellation if any will be applicable as per the discretion of our local associate. In the event, if the passenger misses a pre-booked SIC or private tour, no refund will be applicable and rescheduling may not be possible. Any additional cost of rescheduling, if possible, will need to be borne by the traveller directly on tour.",
          "In the event of a natural calamity or unprecedented political unrest, if any changes need to be done in the Holiday package, refunds, if any, will be at the discretion of relevant service providers.",
          "If, in any case, Americco Holiday is unable to provide the booked travel arrangements, the liability in all cases will be limited to the cost of travel arrangements.",
          "No refunds will be provided for unused transportation mentioned in the itinerary for voluntary modifications made by the traveller.",
          "Passengers not using the transfers included in the package will not be given a cash equivalent or reduction/ concession in their tour package.",
          "No partial refunds or credits will be provided for any unused services on the tour.",
          "The above mentioned Terms have standard cancellation policy and may differ from package to package and period of travel. They may also differ from airline to airline depending on airline used for booking and also destination to destination. Please check and understand the cancellation policies specific to the Holiday package you are booking.",
          "As the services to be provided are booked several months in advance, cancellation of such services marked for a particular departure, results in the Company losing money depending upon the time of cancellation provided by the Supplier. Therefore any cancellation of tour / services booked will attract cancellation charges as specified by the company. If you book a third party product or service, the Terms and Conditions and cancellation policy of such third party would be applicable in addition to the Company's Terms and Conditions. Any cancellation of tours / services has to be in writing clearly stating the reasons for cancellation. In such a case, you expressly agree to the foregoing terms.",
          "The Company reserves the right to cancel any Tour prior to the departure, without assigning any reason. In such an event, all monies paid by you will be fully refunded forthwith in Indian currency (Rupees) only, but no compensation will be payable. In case of Cruise cancellations, 100% of the cruise cost paid will be forfeited, irrespective of time of cancellation. The company cannot assume responsibility for any additional cost or any fees relating to the issuance and / or cancellation of air tickets or other arrangements not done through the company.",
          "The company reserves the right to forfeit the booking deposit, in case of any cancellations. However, passengers whose visas are not granted by the consulates must intimate us at least 45 days in advance of the date of commencement/departure of the tour, at which time the company will deduct the amount as per the booking done per person towards Guidance Charges over & above any other actual expenses, if any, incurred and refund the balance amount. However if such intimation is received after the said period of 45 days prior to the date of commencement/ departure of the tour, the cancellation charges will be applicable dependant on the actual date of cancellation.",
          "The following cancellation charges shall apply irrespective of the reason for cancellation. Do understand and acknowledge that these charges are a genuine pre-estimate of the damages that we will suffer on account of cancellation, and that these damages are called ‘liquidated damages’ in legal language, which are payable without proof of actual damages. You agree not to dispute such deductions or to demand proof of actual damages, when you make any cancellation.",
          "Each package has its own specific cancellation policy which will supersede the above mentioned general cancellation policy in case of a tour cancellation.",
          "Americco Holiday reserves the right to change/modify or cancel your travel arrangements at any point of time.",
          "If we are unable to provide the booked travel arrangements, our liability in all cases shall be limited to the costs of your travel arrangements.",
          "In case your travel arrangements are affected by bad weather conditions or other unforeseeable circumstances, Americco Holiday will try its best to provide alternate dates for the package, if the holiday hasn't already begun.",
          "Americco Holiday will try its best to address any alteration in your outward/return flights by less than 12 hours like changes in aircraft type or accommodation.",
          "In the event that a customer is unable to travel on the tour originally booked by him/her, due to rejection of visas by the concerned embassy, the said customer shall have the option to postpone his/her tour to any other future date or transfer his tour to any other tour and in such case the transfer fee for the transfer of the tour shall apply. However, if the customer books and pays within the cancellation period and is unable to travel due to any reason whatsoever including non-availability of visas or any travel documents, the cancellation policy will apply.",
          "A transfer from one tour to another prior to the departure of the originally booked tour will be treated as a cancellation of the original tour and would attract the cancellation charges as stated hereunder and a fresh booking will have to be made at the available rates.",
          "Even if a client is unable to reach the place of commencement of the tour due to any reason whatsoever including loss of baggage or loss of travel documents, his booking shall be treated as ‘no show’ on the tour and 100% cancellation charges will be levied.",
          "If a client avails pre-tour services or part thereof, or the air tickets (cost of which is included in the main tour cost) but fails to join the group for the main tour at the appointed place, or cancels the tour after using the air tickets or pre-tour arrangements or part thereof, it shall be treated as 'no show’ and there will be no refund whatsoever for the unutilised pre-tour or main tour services.",
        ],
      },
    ],
  },
  {
    id: "refunds",
    title: "Refunds",
    blocks: [
      {
        type: "ul",
        items: [
          "The company reserves the right to determine the quantum of refund payable in case of cancellation or amendment of a Tour. Such refund would be based on various factors like the number of participants, the cancellation policies of suppliers like hoteliers, airlines, coach operators, etc., and the decision of the company on the quantum of refund shall be final.",
          "It would take at least 45 working days to process refunds.",
          "There are no refunds payable for any unutilised or partially utilised services (e.g. Airline tickets, Meals, Entrance Fees, Optional Tour, Hotel, Sightseeing etc.)",
          "The refund for the foreign exchange component of the tour will be in INR only and will be at the prevailing day’s rate of exchanges of the company.",
          "Third Party refund i.e. airlines, cruise, overseas suppliers could take between 30-90 working days, provided relevant support is provided to the Company.",
          "If a tour is cancelled by the Company, then all monies will be refunded after taking into consideration the actual expenses incurred for Visas etc.",
          "There will be no refunds in case of visa rejections.",
        ],
      },
    ],
  },
  {
    id: "refund-claims",
    title: "Refund Claims",
    blocks: [
      {
        type: "p",
        text: "In case of package cancellation, customers must submit their refund claim within 72 hours of cancellation. Refunds will be processed as per the applicable cancellation and refund policy.",
      },
    ],
  },
  {
    id: "interpretation",
    title: "Interpretation and definition",
    blocks: [
      {
        type: "ul",
        items: [
          '"Company" means Connaught Place Services LLP, a limited liability partnership registered under the LLP Act, 2008, having its registered office at G-2, Connaught Place, New Delhi – 110001, India, and includes its successors, assigns, affiliates, subsidiaries, overseas representatives, and any person or entity acting on its behalf.',
          '"Client" means any natural person, legal entity, partnership, trust, association, or any other juristic person who signs this document, makes payment, avails services, or otherwise interacts with the Company for the purpose of visa facilitation, documentation, immigration assistance, post-visa support, or any allied service, and includes his/her heirs, successors, assigns, nominees, and legal representatives.',
          '"Services" means and includes, without limitation, visa facilitation, immigration consultancy, documentation assistance, form filling, appointment scheduling, biometric coordination, post-visa support, return-air ticket booking, accommodation assistance, travel insurance facilitation, university admission coordination, scholarship assistance, and any other allied or ancillary service offered by the Company from time to time.',
          '"Embassy" includes, without limitation, any foreign embassy, high commission, consulate, consulate-general, deputy high commission, honorary consulate, visa application centre, biometric collection centre, or any diplomatic or quasi-diplomatic mission of any foreign sovereign state.',
          '"Vendor" means and includes any overseas university, college, airline, hotel, tour operator, travel agency, immigration authority, scholarship body, or any other third-party entity, whether governmental or private, with whom the Company coordinates for the purpose of rendering Services.',
          '"Document" means and includes any passport, visa, identity card, birth certificate, marriage certificate, educational certificate, mark-sheet, degree, diploma, transcript, bank statement, affidavit, sponsorship letter, medical certificate, police clearance certificate, employment letter, salary slip, income-tax return, property papers, or any other paper, record, file, data, or information submitted by the Client or on his behalf.',
          '"Refund" means and includes any repayment, reimbursement, restitution, or return of monies paid by the Client, whether in whole or in part, and includes any credit note, service credit, or adjustment of any nature whatsoever.',
          '"Force Majeure" means and includes any act of God, war, invasion, hostilities, civil commotion, riot, strike, lockout, epidemic, pandemic, quarantine, earthquake, flood, cyclone, volcanic eruption, tsunami, landslide, fire, explosion, sabotage, terrorism, cyber-attack, hacking, phishing, spoofing, deep-fake, synthetic identity, government restriction, embassy closure, visa suspension, immigration ban, airline strike, hotel closure, university lockdown, scholarship cancellation, or any other event beyond the reasonable control of the Company.',
        ],
      },
    ],
  },
  {
    id: "acceptance",
    title: "Acceptance of terms",
    blocks: [
      {
        type: "ul",
        items: [
          "By affixing his/her signature on this document, by making payment through any mode, by availing any service, by clicking “I Agree” on any digital platform, or by any other act indicative of acceptance, the Client irrevocably, unconditionally and unequivocally accepts, adopts, ratifies and confirms each and every term, condition, clause, sub-clause, paragraph, sentence and word contained without any acceptance if any one make the payment , this terms and conditions consider as a acceptance of the customer herein.",
          "The Client expressly acknowledges and confirms that he/she has read, understood, analysed and appreciated the entire contents of this agreement, including all legal, financial, procedural and technical implications, and has voluntarily entered into this binding contractual relationship without any coercion, undue influence, misrepresentation or fraud.",
          "The Client expressly waives any right to rely upon any verbal assurance, promise, representation, inducement or statement made by any employee, agent, representative, affiliate or associate of the Company, whether within or outside the premises of the Company, whether in person, by telephone, by e-mail, by WhatsApp, by SMS, by social media, or by any other mode of communication, unless the same is reduced to writing and signed by a duly authorized partner of the Company.",
          "This document constitutes the entire agreement between the parties and supersedes all prior negotiations, discussions, correspondence, e-mails, WhatsApp messages, SMS, social-media posts, or any other form of communication, whether written or oral.",
          "No alteration, amendment, modification, deletion, addition, supplement, or variation of any term or condition shall be valid or binding unless the same is reduced to writing and signed by a duly authorised partner of the Company with an express statement that such alteration is intended to override this agreement.",
        ],
      },
    ],
  },
  {
    id: "nature-of-services",
    title: "Nature of services",
    blocks: [
      {
        type: "ul",
        items: [
          "The Company acts solely as a facilitator, coordinator, intermediary, and channel of communication between the Client and overseas vendors, embassies, universities, airlines, hotels, tour operators, immigration authorities, scholarship bodies, or any other third-party entities.",
          "The Company does not, and cannot, guarantee any outcome, result, approval, confirmation, rejection, timeline, processing speed, refund timeline, or any other consequence, as the same is dependent upon third-party entities beyond the control, jurisdiction, or influence of the Company.",
          'The Company is not the principal service provider, and all services are rendered on a "best-effort" basis without any warranty, guarantee, assurance, or representation of any kind, express or implied, statutory or otherwise.',
          "The Company does not assure, warrant, guarantee, or represent that: (a) the visa will be granted; (b) the visa will be granted within a specific time; (c) the visa will be granted for a specific period; (d) the visa will be granted for a specific purpose; (e) the visa will not be cancelled, suspended, revoked, or curtailed; (f) the refund will be processed within a specific time; (g) the refund will be processed at all; (h) the refund will be in cash or in full; (i) the embassy will not change its policy, procedure, fee, or requirement; (j) the airline will not cancel, reschedule, or delay the flight; (k) the hotel will not cancel, overbook, or change the reservation; (l) the university will not reject the application, change the intake, or cancel the admission; (m) the scholarship will be granted or continued; (n) the immigration authority will not reject, suspend, or cancel the application; (o) the biometric appointment will be available on the desired date; (p) the document will be accepted by the embassy; (q) the document will not be questioned, verified, or rejected by the embassy; (r) the payment will not be frozen, reversed, or charged-back by the bank; (s) the exchange rate will remain favourable; (t) the pandemic will not recur; (u) the government will not impose restrictions; (v) the force majeure event will not occur; (w) the cyber-attack will not happen; (x) the hacking will not take place; (y) the phishing will not succeed; or (z) any other event beyond the control of the Company will not occur.",
        ],
      },
    ],
  },
  {
    id: "third-party",
    title: "Third-party dependency",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client acknowledges and accepts that most services involve foreign, overseas, external, or third-party vendors, authorities, institutions, airlines, hotels, tour operators, immigration bodies, scholarship agencies, embassies, consulates, high commissions, deputy high commissions, honorary consulates, visa application centres, biometric collection centres, or any other diplomatic or quasi-diplomatic missions of any foreign sovereign state, and such entities are governed by their own laws, policies, procedures, rules, regulations, guidelines, instructions, circulars, notifications, orders, judgments, decrees, ordinances, statutes, or any other legislative or executive instruments, which may change at any time without notice.",
          "The Company has no control, influence, jurisdiction, or authority over: (a) the processing speed of any embassy, consulate, or visa application centre; (b) the internal approval or rejection policies of any embassy, consulate, or immigration authority; (c) the refund policies of any embassy, consulate, or immigration authority; (d) the fee policies of any embassy, consulate, or immigration authority; (e) the document verification policies of any embassy, consulate, or immigration authority; (f) the biometric collection policies of any embassy, consulate, or immigration authority; (g) the medical examination policies of any embassy, consulate, or immigration authority; (h) the police clearance policies of any embassy, consulate, or immigration authority; (i) the sponsor verification policies of any embassy, consulate, or immigration authority; (j) the hotel booking policies of any overseas hotel; (k) the airline booking policies of any overseas airline; (l) the university admission policies of any overseas university; (m) the scholarship policies of any overseas scholarship body; (n) the tour operator policies of any overseas tour operator; (o) the pandemic-related policies of any government; (p) the force majeure-related policies of any government; (q) the exchange rate policies of any bank or financial institution; (r) the cyber-security policies of any embassy, consulate, or immigration authority; (s) the data retention policies of any embassy, consulate, or immigration authority; (t) the privacy policies of any embassy, consulate, or immigration authority; (u) the refund policies of any embassy, consulate, or immigration authority; (v) the suspension, revocation, cancellation, or curtailment policies of any embassy, consulate, or immigration authority; (w) the change, amendment, modification, alteration, or variation policies of any embassy, consulate, or immigration authority; (x) the force majeure policies of any embassy, consulate, or immigration authority; (y) the pandemic policies of any embassy, consulate, or immigration authority; or (z) any other policy, procedure, rule, regulation, guideline, instruction, circular, notification, order, judgment, decree, ordinance, statute, or any other legislative or executive instrument of any foreign sovereign state, government, authority, institution, agency, body, or entity.",
          "Delays caused due to third-party dependency shall not be treated as deficiency of service on the part of the Company, and the Company shall not be liable for any loss, damage, cost, expense, or inconvenience arising out of such delays.",
        ],
      },
    ],
  },
  {
    id: "payment-terms",
    title: "Payment terms",
    blocks: [
      {
        type: "ul",
        items: [
          "All payments made by the Client shall be towards facilitation charges, coordination charges, vendor processing fees, embassy fees, consulate fees, university fees, airline fees, hotel fees, tour operator fees, scholarship body fees, or any other third-party fees, as the case may be.",
          "The Client acknowledges and accepts that once the payment is transferred to any overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity, the same cannot be recalled, reversed, refunded, or repatriated by the Company at will, whim, desire, request, or command of the Client.",
          "The Client acknowledges and accepts that payment to the Company does not mean retention of funds by the Company, and the Company may transfer, remit, transmit, or pay the entire amount or any part thereof to any overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity, at any time, without notice to the Client.",
        ],
      },
    ],
  },
  {
    id: "refund-back-to-back",
    title: "Refund policy – back-to-back basis",
    blocks: [
      {
        type: "ul",
        items: [
          "Any refund, if applicable, shall be processed strictly on a back-to-back basis, i.e., only after the Company actually receives the refund amount from the overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity.",
          "The Company shall not be liable to refund any amount from its own funds, capital, reserves, or any other source, before receipt of refund from the vendor.",
          "The Client expressly agrees that the refund obligation of the Company arises only upon receipt of refund by the Company, and not upon mere request, demand, or claim by the Client.",
          "Refund timelines are indicative only and may exceed 6 (six) months, 9 (nine) months, 12 (twelve) months, or longer, depending upon the jurisdiction, policy, procedure, and discretion of the overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity.",
          "Time is not the essence of the contract in matters relating to refund, and the Company shall not be liable for any delay in refund processing.",
        ],
      },
    ],
  },
  {
    id: "partial-refund",
    title: "Partial refund / adjustment",
    blocks: [
      {
        type: "ul",
        items: [
          "Refund, if any, may be partial, adjusted, converted into service credit, or used for future services, at the sole discretion of the Company.",
          "Cash refund is not an automatic right of the Client unless the vendor releases funds to the Company.",
        ],
      },
    ],
  },
  {
    id: "non-refundable",
    title: "Non-refundable components",
    blocks: [
      {
        type: "ul",
        items: [
          "The following components are absolutely non-refundable, non-transferable, non-adjustable, and non-creditable: (a) service charges; (b) processing fees; (c) consultation fees; (d) documentation costs; (e) government fees; (f) embassy fees; (g) consulate fees; (h) university fees; (i) airline fees; (j) hotel fees; (k) tour operator fees; (l) scholarship body fees; (m) biometric fees; (n) medical examination fees; (o) police clearance fees; (p) courier charges; (q) translation charges; (r) notarisation charges; (s) attestation charges; (t) apostille charges; (u) any other fee or charge paid to any third-party entity.",
        ],
      },
    ],
  },
  {
    id: "force-majeure",
    title: "Force majeure",
    blocks: [
      {
        type: "ul",
        items: [
          "The Company shall not be liable for any delay, non-performance, suspension, interruption, or termination of services due to any force majeure event, including but not limited to: (a) acts of God; (b) war, invasion, hostilities, civil commotion, riot, strike, lockout; (c) epidemic, pandemic, quarantine, medical emergency; (d) earthquake, flood, cyclone, volcanic eruption, tsunami, landslide, fire, explosion; (e) sabotage, terrorism, cyber-attack, hacking, phishing, spoofing, deep-fake; (f) government restriction, embargo, sanction, prohibition, closure; (g) visa suspension, immigration ban, embassy closure; (h) airline strike, hotel closure, university lockdown; (i) scholarship cancellation, tour operator bankruptcy; (j) exchange rate fluctuation, bank failure, financial crisis; (k) data breach, ransomware, malware, virus, trojan; (l) any other event beyond the reasonable control of the Company.",
        ],
      },
    ],
  },
  {
    id: "best-effort",
    title: "Best effort obligation",
    blocks: [
      {
        type: "ul",
        items: [
          "The Company undertakes to use its best professional efforts, skill, care, diligence, and expertise in rendering services.",
          "The Company does not guarantee any result, outcome, approval, confirmation, rejection, timeline, refund, or any other consequence.",
        ],
      },
    ],
  },
  {
    id: "client-obligations",
    title: "Client obligations",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client shall: (a) provide accurate, complete, truthful, and up-to-date information; (b) submit genuine, original, valid, and unaltered documents; (c) respond promptly, accurately, and truthfully to all queries, requests, or clarifications; (d) comply with all policies, procedures, rules, regulations, guidelines, instructions, circulars, notifications, orders, judgments, decrees, ordinances, statutes, or any other legislative or executive instruments of any embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity.",
          "Any misrepresentation, concealment, suppression, falsification, fabrication, forgery, tampering, alteration, deletion, addition, interpolation, or superimposition of any information or document shall absolve the Company of all liability and shall entitle the Company to forfeit all amounts paid by the Client.",
        ],
      },
    ],
  },
  {
    id: "civil-nature",
    title: "No criminal liability acknowledgment",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client expressly acknowledges and accepts that this transaction is purely civil and commercial in nature.",
        ],
      },
      { type: "p", text: "Nature of delay and legal character" },
      {
        type: "ul",
        items: [
          "The Client expressly acknowledges and agrees that any delay, deferment, or non-receipt of refund arising solely due to dependency on overseas service providers, third-party vendors, foreign authorities, banking channels, or regulatory processes is an inherent commercial risk of the transaction.",
          "Such delay or non-receipt shall be treated as a purely contractual and civil matter, arising out of third-party processes beyond the Company’s direct control, and shall not give rise to any allegation of dishonest intention, wrongful retention, misuse of funds, or any allegation of unlawful conduct against the Company or its representatives.",
          "The Client further agrees that the Company has acted and shall continue to act in good faith, with bona fide intent and on a best-efforts basis, and that disputes, if any, shall be addressed strictly in accordance with the dispute resolution mechanism provided under this Agreement.",
        ],
      },
    ],
  },
  {
    id: "waiting-period",
    title: "Mandatory waiting period",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client shall not initiate any legal proceeding (civil, criminal, consumer, matrimonial, labour, taxation, or any other) before expiry of 365 (three hundred sixty-five) days from the date of refund request.",
          "Any complaint, petition, suit, application, appeal, revision, or any other proceeding filed before the expiry of the mandatory 365-day period shall be deemed premature, vexatious, and frivolous, and shall entitle the Company to claim special damages under Section 350 of the Bharatiya Nyaya Sanhita, 2023.",
        ],
      },
    ],
  },
  {
    id: "arbitration",
    title: "Dispute resolution – arbitration",
    blocks: [
      {
        type: "ul",
        items: [
          "All disputes, differences, claims, complaints, suits, proceedings, or questions (whether civil, criminal, consumer, matrimonial, labour, taxation, or any other) arising out of or in connection with this agreement shall be finally resolved through arbitration under the Arbitration and Conciliation Act, 1996.",
          "Seat and venue of arbitration: Delhi.",
          "Language of arbitration: English.",
          "Number of arbitrators: One (1), to be appointed by the Chairman, Delhi High Court Bar Association.",
          "Courts at Delhi shall have exclusive jurisdiction to the exclusion of all other courts.",
          "The Client shall not approach any court, tribunal, forum, commission, authority, or body (including but not limited to consumer forums, civil courts, criminal courts, labour courts, tax tribunals, or any other judicial or quasi-judicial authority) before exhausting the arbitration remedy.",
        ],
      },
    ],
  },
  {
    id: "jurisdiction",
    title: "Jurisdiction and governing law",
    blocks: [
      {
        type: "ul",
        items: [
          "Exclusive jurisdiction of courts at Delhi to the exclusion of all other courts.",
          "Governing law: Laws of India, including the Constitution of India, the Arbitration and Conciliation Act, 1996, the Bharatiya Nyaya Sanhita, 2023, the Bharatiya Nagarik Suraksha Sanhita, 2023, and the Information Technology Act, 2000.",
        ],
      },
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    blocks: [
      {
        type: "ul",
        items: [
          "Liability, if any, shall be limited to the amount actually received by the Company from the overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity, and shall not exceed the amount actually received by the Company.",
          "No interest, compensation, damages, mental harassment, agony, pain, suffering, or any other claim shall be payable by the Company.",
          "The Company shall not be liable for any consequential, indirect, incidental, special, punitive, exemplary, or treble damages, whether in contract, tort, equity, or otherwise.",
        ],
      },
    ],
  },
  {
    id: "confidentiality",
    title: "Confidentiality and data protection",
    blocks: [
      {
        type: "ul",
        items: [
          "All communications, documents, data, information, WhatsApp messages, e-mails, SMS, social-media posts, voice recordings, video recordings, biometric data, and any other material shared by the Client shall be deemed confidential and proprietary.",
          "The Client shall not disclose, publish, circulate, transmit, or share any such confidential information without the prior written consent of the Company.",
          "The Company reserves the right to retain, store, share, or transmit such confidential information to: (a) law-enforcement agencies; (b) embassies, consulates, immigration authorities; (c) forensic laboratories; (d) courts, tribunals, arbitration panels; (e) any other person or entity whose assistance is required for investigation, prosecution, or dispute resolution, without any liability whatsoever.",
        ],
      },
    ],
  },
  {
    id: "electronic",
    title: "Electronic communication and digital signatures",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client expressly consents to receive communications via: (a) WhatsApp; (b) e-mail; (c) SMS; (d) social-media platforms; (e) voice calls; (f) video calls; (g) any other electronic mode.",
          "Such electronic communications shall be legally valid, binding, and admissible in any court, tribunal, or arbitration proceeding.",
          "The Client waives any right to challenge the authenticity, validity, or admissibility of such electronic communications.",
        ],
      },
    ],
  },
  {
    id: "severability",
    title: "Severability",
    blocks: [
      {
        type: "ul",
        items: [
          "If any clause, sub-clause, paragraph, sentence, or word is held to be invalid, illegal, void, unenforceable, or unconstitutional by any court, tribunal, or authority, the remaining provisions shall continue to be valid and enforceable to the fullest extent permitted by law.",
          "The invalid provision shall be severed and replaced with a valid provision that closest reflects the intent of the original provision.",
        ],
      },
    ],
  },
  {
    id: "entire-agreement",
    title: "Entire agreement",
    blocks: [
      {
        type: "ul",
        items: [
          "This document constitutes the entire agreement between the parties and supersedes all prior negotiations, discussions, correspondence, e-mails, WhatsApp messages, SMS, social-media posts, or any other form of communication, whether written or oral.",
          "No alteration, amendment, modification, deletion, addition, supplement, or variation of any term or condition shall be valid or binding unless the same is reduced to writing and signed by a duly authorised partner of the Company with an express statement that such alteration is intended to override this agreement.",
        ],
      },
    ],
  },
  {
    id: "declaration",
    title: "Client declaration and acknowledgment",
    blocks: [
      {
        type: "ul",
        items: [
          "The Client expressly acknowledges and confirms that: (a) he/she has read, understood, analysed, and appreciated the entire contents of this agreement; (b) he/she has voluntarily and without coercion accepted all terms and conditions; (c) he/she expressly waives any right to initiate any legal proceeding before expiry of the mandatory 365-day waiting period and completion of arbitration proceedings; (d) he/she expressly waives any right to rely upon any verbal assurance, promise, representation, or statement not contained in this document; (e) he/she expressly acknowledges that refund obligation arises only upon receipt of refund by the Company from the overseas vendor, embassy, consulate, university, airline, hotel, tour operator, scholarship body, or any other third-party entity; (f) he/she expressly acknowledges that the Company is not the principal service provider and does not guarantee any outcome, result, approval, confirmation, rejection, timeline, or refund; (g) he/she expressly acknowledges that this transaction is purely civil and commercial in nature and does not constitute any criminal offence under any statute, act, ordinance, regulation, rule, or law, whether Indian or foreign; (h) he/she expressly acknowledges that any premature legal action shall be deemed vexatious and shall entitle the Company to claim special damages under Section 350 of the Bharatiya Nyaya Sanhita, 2023; (i) he/she expressly acknowledges that all communications are confidential and proprietary and shall not be disclosed without prior written consent; (j) he/she expressly acknowledges that electronic communications are legally valid and binding; (k) he/she expressly acknowledges that the jurisdiction is exclusive to courts at Delhi; (l) he/she expressly acknowledges that arbitration is mandatory and must be exhausted before approaching any court, tribunal, or forum; (m) he/she expressly acknowledges that the limitation of liability clause is binding and enforceable; (n) he/she expressly acknowledges that the confidentiality clause is binding and enforceable; (o) he/she expressly acknowledges that the entire agreement clause is binding and enforceable; (p) he/she expressly acknowledges that the severability clause is binding and enforceable; (q) he/she expressly acknowledges that the client declaration and acknowledgment clause is binding and enforceable; (r) he/she expressly acknowledges that this agreement is legally binding, enforceable, and admissible in any court, tribunal, or arbitration proceeding; and (s) he/she expressly acknowledges that he/she has voluntarily accepted all terms and conditions without any coercion, undue influence, misrepresentation, or fraud.",
          'The Client expressly declares that: "I have read, understood, and voluntarily accepted all terms and conditions including refund dependency on overseas vendors, mandatory arbitration, exclusive jurisdiction, limitation of liability, confidentiality, and the entire agreement clause. I expressly waive any right to initiate any legal proceeding before expiry of the mandatory 365-day waiting period and completion of arbitration proceedings. I expressly acknowledge that this agreement is legally binding, enforceable, and admissible in any court, tribunal, or arbitration proceeding. I expressly declare that I have voluntarily accepted all terms and conditions without any coercion, undue influence, misrepresentation, or fraud."',
        ],
      },
    ],
  },
  {
    id: "hotels",
    title: "Hotels",
    blocks: [
      {
        type: "ul",
        items: [
          "Standard hotel check-in time for domestic and international hotels is from 1400 hours to 1600 hours and check-out time is 1000 hours to 1200 hours.",
          "Complimentary early check-in or late check-out will be subject to availability at the discretion of the hotel.",
          "International hotels general breakfast timings are between 6:30 am-10:00 am unless otherwise mentioned in the itinerary. In the event of an early start in the morning, packed breakfast, if requested, is subject to the availability and at the discretion of the hotel.",
          "Additional cost of surcharges may be applicable during trade fairs, group events or similar occasions in the hotel.",
          "You will be out sightseeing most of the time and hence we have taken care to select hotels which are convenient and comfortable. Hence, sometimes they may be located away from the city centre. Most of the rooms have private bath or shower. The hotels will either be those shown in the itinerary or of the same category. Due to trade fairs and conventions in the cities, the hotels may be blocked out for more than 2 years in advance. In view of this, you may have to stay in hotels further away from the cities and itineraries may have to be altered / amended. Since the rooms are comparatively smaller, we would recommend only 3 people in one room for your own comfort. Triple rooms are usually no larger than twin rooms and the third bed is often a rollaway cot put in a twin room for the night.",
          "All baggage and personal effects are at all times and under all circumstances your responsibility. We will not be responsible or liable in case of loss of such items from the hotel premises / coach / Cruise / Airport / during travel or place of visit etc. Some hotels offer the facility of safe deposit lockers, which can be availed by you at your own cost and risk. The company will not be liable for any loss/theft from the same. Any damages caused to the hotel rooms /coach / place of visit etc. during your stay/tour/visit, shall be borne and payable by you, and the company will not be liable for the same. Company is not liable if there is sudden disruption/disorder of telephone, internet services, and other amenities while staying at the hotels. The company will also not be responsible for the facilities provided or not provided in the room/bathroom/hotel premises etc. by the Hotel or its staff. Rude or unprofessional behaviour of hotel staff does not come under the direct purview of the company and the company will not be responsible for the same.",
          "Facilities like minibar, pay television channels, telephone etc. are not complimentary and these facilities, if used by the customer, have to be paid for by the customer directly to the Hotel and such charges are not included in the tour cost. The customer will have to abide by the check-in /check-out time of the hotel.",
          "Any changes made directly by the hotel come under their direct purview and we will not be liable for any compensation due to this change.",
          "Requests for double rooms will be subject to availability and in cases when a double is not available, we will provide you with a twin room.",
          "Certain Holiday packages may have black-out dates during certain periods of the year on account of exhibitions, events or trade fairs.",
          "Due to global events and trade fairs, the hotels may be blocked well in advance. In such cases, the holiday itinerary will be altered and you may have to stay in a different hotel of the same category.",
          "Certain international as well as domestic attractions require a mandatory pre-booking and advance notice which shall be intimated at the time of booking.",
          "An alternate accommodation of the same category will be arranged in case the mentioned hotel is unavailable on the requested date. Americco Holiday reserves the right to substitute a hotel of similar class if it is considered necessary or advisable.",
          "Each hotel has its own room occupancy and child policies, and Americco Holiday is liable to follow the same. Hence, room occupancy will be recommended and advised by our travel experts at the point of sale accordingly.",
          "A child travelling for whom ‘without a bed’ charge has been paid, would not be entitled to a separate bed or a rollover bed based on the hotel policy. In case, ‘with bed’ charge has been paid for the child and you decide not to avail such facility while on the tour, you would not be entitled for any refund. In case you decide to seek an extra bed for the child booked on ‘without a bed’ basis on the tour, it will be subject to availability where you shall be bound to pay directly the additional amount charged by the concerned hotel.",
          "Maximum 3 people are allowed in one room.",
          "An additional mattress or a rollaway bed will be provided for the third person sharing the room. It may vary as per the respective hotel policy.",
          "The cost for triple sharing in a double room will be calculated as the cost of an adult on extra bed, unless otherwise specified by our associate service provider.",
          "Hotels that form part of the domestic tour are hand-picked by Americco Holiday keeping in mind the ultimate comfort of the passengers. The hotels selected are usually the best in their respective categories and are selected on the basis of strong internal assessment.",
          "Americco Holidays will not be held liable for any inconvenience or discomfort caused to the customer due to the insufficient services provided at the hotel. Americco Holiday acts as an agent between the customer and the hotel, and will under no circumstance be held responsible for inadequate services provided by the hotel.",
          "The customer will be liable to make good any damage(s) caused by any act of the customer (willful/negligent) to the property of the hotel in any manner whatsoever. The extent and the amount of the damage so caused will be as determined by the concerned hotel. Americco Holiday will not intervene in the same in any way.",
          "In case the customer makes any changes in their accommodation while on the domestic tour, Americco Holiday shall not refund or pay compensation in any manner whatsoever. The customer would also be liable to pay any additional sum that is required to be paid consequent to the previously mentioned changes made in the accommodation.",
          "Accommodation will be provided at the hotels mentioned or in similar range hotels.",
        ],
      },
    ],
  },
  {
    id: "children",
    title: "Travelling with children",
    blocks: [
      {
        type: "ul",
        items: [
          "The airfare as well as the land component for the holiday package would be determined as per the age of the infant or child on the date of return to home destination after the tour.",
          "Child fare is based on sharing the room with two adults.",
          "Child policy differs from hotel to hotel. Before booking the Holiday package, all passengers must verify and understand the same to avoid price related issues.",
          "A child travelling with two adults on ‘without a bed’ charge package will not be entitled to a separate bed or rollover and breakfast, based on the hotel policy. If any of these are services required for the child, please contact the hotel directly. It will be at a supplement cost charged by the respective hotel.",
          "Children from 12 years onward shall be charged adult fare and those aged between 6 to 11 years shall be charged child fare, unless otherwise specified in the tour. However, when the itinerary cost includes air travel, passengers aged between 3 years and 11 years will be charged child fare.",
        ],
      },
    ],
  },
  {
    id: "meals",
    title: "Meals",
    blocks: [
      {
        type: "ul",
        items: [
          "The menus for all meals are pre-set on the tour. We cannot provide a special meal, nor do we guarantee a special diet to the customer.",
          "If we Provide all meals on buffet system there is approx 1-2 hrs timing for every meals if any person not join the meals or not taken the meals on time Americco holiday is not responsible for this .",
          "Americco Holiday reserves the right to change the menu if circumstances necessitate such a change. If the customer does not avail the meals (as offered in the menu) for any reason attributable to the customer, then no claim can be made for the unutilized meal against Americco Holiday.",
          "Americco Holiday entertains the requests for special meals/room allocations only when the customer gives such requests in writing. Americco Holiday will take all necessary steps to ensure that these special requests are honoured. However, if due to any circumstance, these requests are not honoured, Americco Holiday would not be liable for any claim by the customer. It is also to be noted that, these special meals may be chargeable and the customer will have to bear the changes over and above the tour / package cost.",
        ],
      },
    ],
  },
  {
    id: "transfers",
    title: "Transfers",
    blocks: [
      {
        type: "ul",
        items: [
          "When we say that your transport (arrivals, departures and sightseeing) will be by ‘seat-in-coach basis’, we mean that a comfortable van / bus/ coach will be provided to you depending upon the total number of arrivals. Please note we will be clubbing passengers arriving around similar time and dropping at various hotels. In case you don't approve of the same, we recommend you to book a private vehicle at a supplement cost.",
          "Customer needs to avail the SIC from the scheduled pick up point at the scheduled time. Americco Holiday is not responsible if the pick-up is missed due to customer’s delay.",
          "On tours, air-conditioned/air-cooled/ non air-conditioned vehicles are used for transfer purposes including local sightseeing tours. There are no seat numbers allocated and the customers shall follow instructions of the Tour Manager in this regard.",
          "Please note that air-conditioner will not work in high hills. Also, sometimes due to extreme weather conditions the same may not seem to be very effective.",
          "In case the customer is carrying any valuable personal items, it is advisable not to leave it behind at the time of disembarking/ leaving the coach. Americco Holiday will not be held responsible or liable in case of loss of such items from the coach. All baggage and personal goods are at all times and in all circumstances, the responsibility of the customer.",
          "Any damage caused to the vehicle during travel because of the actions of the customer (willful/negligent), shall be payable by the customer, and Americco Holiday will, in no manner whatsoever, be liable for the same.",
          "The drivers of the vehicles are bound by specific rules like maximum driving hours within a day/during a week, rest period per day/week etc. Customers will have to strictly adhere to the prescribed timetable for the day so that the driver can complete the travel. In case, any of the sightseeing schedules is missed due to delays caused by the customer, the same will not be refunded to the customer under any circumstances. Vehicle will be provided as per group size.",
          "The company will not be responsible for any defect in the coach or in the Air-conditioner / air-cooler or for the behaviour of the driver or the attendant (applicable for seat in coach as well as private vehicles).",
        ],
      },
    ],
  },
  {
    id: "visas",
    title: "Visas",
    blocks: [
      {
        type: "ul",
        items: [
          "Passengers are requested to ensure their passport validity of 6 months and should follow visa procedures.",
          "Americco Holiday recommends passengers to get their visas before departure for countries offering Visa On Arrival facility for hassle-free travel experience as it might take too much of your time at the arrival. (This is in case the country in question offers a visa before departure option).",
          "If the passenger is looking at obtaining Visa On Arrival, he/she should be aware of the documents and requirements of the specific country to successfully obtain the Visa On Arrival. Americco Holiday is not responsible for any non-grant of visa to traveller.",
          "In cases where Americco Holiday is assisting the passenger with visa application, please note that the company only acts as a visa facilitator. Granting or refusing the visa application is at the sole discretion of the Consulate/Embassy/Immigration Department of that specific country.",
          "Visa application fee once paid will be non-refundable. Re-application of visa, if required may result in additional fee depending on rules and regulations of the relevant Embassy.",
          "At any given point of time post the visa application, the consulate may request for additional visa documents or personal presence of the traveller. Any additional visa related expense on this account will have to be borne by the passenger. Americco Holiday in its capacity as a facilitator can assist with the arrangements in such situation but will not be able to get any waivers as this would be as per the Consulate/Embassy/Immigration Department requirement.",
          "All the customers travelling on a Americco Holiday Holiday tour must be in possession of a valid visa. However, kindly note that it is entirely at the discretion of the concerned Consulate / Authorities to grant / reject visa even after submitting all relevant documents and the company will not be held responsible for the same. The company is not at all liable for such cases or has any influence on the consulate/embassy’s decision. The role of the company is only to provide necessary guidance to the customer for the purpose of applying for Visa. The company will not be responsible for non-issuance of visa due to receipt of incomplete / delayed documents from the Customers. It is a possibility that the consulate may ask the passengers to appear for a personal interview. This is at the sole discretion of the Consulate / Authorities. If the required documents are not submitted by the customer, the issuance of visa will further be delayed/rejected, and the customer will not hold Americco Holiday liable for the same. Customer should adhere to all the norms and conditions laid by the Consulate/Embassy upon rejection of visa. If the customer wishes to reapply for the visa, he/she is liable to pay again the requisite fee to the Consulate and he/she cannot claim from Americco Holiday.",
          "It shall be solely your responsibility to hold valid travel documents like passports, visas and ensure other statutory clearances like immigration, to enable you to travel on the tour hassle free.",
        ],
      },
    ],
  },
  {
    id: "forex",
    title: "Foreign exchange",
    blocks: [
      {
        type: "ul",
        items: [
          "Forex payment is a part of BTQ of the passenger.",
          "The tour/holiday package is subject to RBI / GOI rules & regulations. Part of the tour cost/holiday package cost will be paid in EURO/USD/AUD out of your BTQ.",
          "The card that swiped for payment of the tour’s foreign exchange should be of the cardholder himself/herself. The cardholder cannot use his/her card for payment of another person’s tour package.",
          "If husband, wife and two children are travelling together as a family, husband’s card is acceptable.",
          "The immediate family/kin, e.g. father can pay for the children, mother can pay for the children stands good. However, the person paying/cardholder should also be among the travelers.",
          "For packages with FX (Foreign Exchange) component only, initial deposit amount collected in INR for booking, shall be adjusted towards the balance FX component at the time of final FX payment.",
          "The ROE(Rate of Exchange) for the entire FX component of the tour, shall be considered as per the prevailing ROE on the day final payment is being made.",
        ],
      },
    ],
  },
  {
    id: "insurance",
    title: "Insurance",
    blocks: [
      {
        type: "ul",
        items: [
          "Americco Holiday strongly recommends all the passengers to cover their domestic and international holidays with travel insurance at an additional cost before departing for your tour. To buy travel insurance, please connect with our travel experts. The travel insurance must be carried on the tour all the time. In the event of any eventuality, Americco Holiday will only act as a facilitator between the traveller and the insurance company, and will assist in the process of submitting the relevant claims. Americco Holiday will not be able to influence the insurance company at any given point of time and any documentation, invoices, prescriptions required for the claims will be required to be provided by the traveller to us to assist with the claim process.",
          "Americco Holiday is not liable or responsible for any baggage loss, injury, damage, accident, death, breakdown or irregularity, which may occur during the tour arrangement. Expenses occurred due to weather conditions, strikes, war and any other cause whatsoever must be borne by the passenger.",
        ],
      },
    ],
  },
  {
    id: "health",
    title: "Health",
    blocks: [
      {
        type: "ul",
        items: [
          "We request all the passengers to obtain proper health recommendations. Please ensure that you take all the recommended medication and follow all medical advice depending on the countries you intend to visit.",
          "Passengers requiring special attention during the tour for any reason (like being differently-abled, pregnant, suffering chronic disease or general ill-health) shall inform Americco Holiday about the same before booking the tour.",
          "Americco Holiday reserves the right to ask the customer to provide written certification of his medical fitness before departure. In the event that a medical condition has not been disclosed, Americco Holiday shall not be liable to provide any assistance or refund the money.",
          "If Americco Holiday has to organize special arrangements in compliance with the passenger request for special attention, the passenger shall be responsible for additional expenses related with the request.",
        ],
      },
      {
        type: "p",
        text: "I/We have read the above terms & conditions and will abide with the same.",
      },
      {
        type: "p",
        text: "If anyone after receiving this agreements without signed they proceed for booking and make the payment, this terms condition consider as a acceptance.",
      },
    ],
  },
];
