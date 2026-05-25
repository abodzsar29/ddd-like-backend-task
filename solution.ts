/* text
Event Registration System

PROBLEM STATEMENT

Implement an Event Registration System that manages different types of events,
handles participant registrations, manages waitlists, and provides analytics.

The system processes commands through standard input and outputs results to
standard output.

----------------------------------------------------------------------
EVENT TYPES
----------------------------------------------------------------------

The system supports three types of events with different registration
requirements:

1. CONFERENCE
   - Requires business email addresses
   - Business email must contain "@company" OR "@business" in the domain

2. WORKSHOP
   - Requires minimum skill level

3. WEBINAR
   - No restrictions

----------------------------------------------------------------------
FUNCTIONAL REQUIREMENTS
----------------------------------------------------------------------

The system must support:

- Event creation with capacity limits and requirements
- Participant registration with validation based on event type
- Automatic waitlist management when events reach capacity
- Waitlist promotion when registrations are cancelled
- Duplicate registration prevention

----------------------------------------------------------------------
METHODS TO IMPLEMENT
----------------------------------------------------------------------

addEvent(eventId, eventType, capacity, requirements)
→ Returns:
   true  if successful
   false if duplicate ID or invalid parameters

registerParticipant(eventId, participantId, email, skillLevel)
→ Returns:
   0                 for successful registration
   positive number   for waitlist position
   -1                for failure

cancelRegistration(eventId, participantId)
→ Returns:
   true  if successful
   false otherwise

findRegisteredEvents(participantId)
→ Returns:
   sorted array of event IDs where the participant is registered
   successfully (NOT waitlisted)

----------------------------------------------------------------------
INPUT FORMAT
----------------------------------------------------------------------

Each line contains one command with space-separated parameters:

addEvent <eventId> <eventType> <capacity> <requirements>

registerParticipant <eventId> <participantId> <email> <skillLevel>

cancelRegistration <eventId> <participantId>

findRegisteredEvents <participantId>

----------------------------------------------------------------------
REQUIREMENTS PARAMETER
----------------------------------------------------------------------

Empty:
""

Business email:
"business_email"

Skill level:
"skill_level:BEGINNER"
"skill_level:INTERMEDIATE"
"skill_level:ADVANCED"

Multiple:
"business_email,skill_level:INTERMEDIATE"

----------------------------------------------------------------------
SAMPLE INPUT / OUTPUT
----------------------------------------------------------------------

Input:

addEvent CONF001 CONFERENCE 100 business_email
addEvent WORK001 WORKSHOP 20 skill_level:BEGINNER
addEvent WEB001 WEBINAR 500
registerParticipant CONF001 P001 john@company.com BEGINNER

Output:

true
true
true
0

----------------------------------------------------------------------
BUSINESS RULES
----------------------------------------------------------------------

1. No duplicate registrations for the same participant
   in the same event

2. Waitlist management must use FIFO
   (first in, first out)

3. Automatic promotion when capacity becomes available

4. Validation occurs BEFORE registration or waitlisting

----------------------------------------------------------------------
CONSTRAINTS
----------------------------------------------------------------------

- Event IDs are unique
- Capacity is positive
- Skill levels are:
    BEGINNER
    INTERMEDIATE
    ADVANCED
- Event types are:
    CONFERENCE
    WORKSHOP
    WEBINAR
*/

'use strict';

const EVENT_TYPES = ['CONFERENCE', 'WORKSHOP', 'WEBINAR'] as const;
type EventType = typeof EVENT_TYPES[number];

const SKILL_BEGINNER = "BEGINNER";
const SKILL_INTERMEDIATE = "INTERMEDIATE";
const SKILL_ADVANCED = "ADVANCED";

const SKILL_LEVELS = [
    SKILL_BEGINNER,
    SKILL_INTERMEDIATE,
    SKILL_ADVANCED
] as const;

type SkillLevel = typeof SKILL_LEVELS[number];

///////////////////////////////

type Participant = {
    participantId: string;
    email: string;
    skillLevel: SkillLevel;
};

type EventData = {
    eventId: string;
    eventType: EventType;
    capacity: number;
    requirements: string[];

    registered: Map<string, Participant>;
    waitlist: Participant[];
};

class EventRegistrationSystem {

    private events: Map<string, EventData>;

    constructor() {
        this.events = new Map();
    }

    private isValidEventType(eventType: string): boolean {
        return EVENT_TYPES.includes(eventType as EventType);
    }

    private isValidSkillLevel(skillLevel: string): boolean {
        return SKILL_LEVELS.includes(skillLevel as SkillLevel);
    }

    // private parseSkillRequirement(requirements: string[]): string | null {
    //     for (const requirement of requirements) {
    //         if (requirement.startsWith("skill_level:")) {
    //             return requirement.split(":")[1];
    //         }
    //     }

    //     return null;
    // }

    private satisfiesRequirements(
        event: EventData,
        email: string,
        skillLevel: string
    ): boolean {

        for (const requirement of event.requirements) {

            if (requirement === "business_email") {

                const lowerEmail = email.toLowerCase();

                const isBusiness =
                    lowerEmail.includes("@company") ||
                    lowerEmail.includes("@business");

                if (!isBusiness) {
                    return false;
                }
            }

            if (requirement.startsWith("skill_level:")) {

                const requiredSkill =
                    requirement.split(":")[1];

                const skillRank: Record<string, number> = {
                    BEGINNER: 1,
                    INTERMEDIATE: 2,
                    ADVANCED: 3
                };

                if (
                    skillRank[skillLevel] <
                    skillRank[requiredSkill]
                ) {
                    return false;
                }
            }
        }

        return true;
    }


    // Does 1 thing: pushes
    addEvent(
        eventId: string,
        eventType: string,
        capacity: number,
        requirements: string[]
    ): boolean {

        if (
            this.events.has(eventId) ||
            !this.isValidEventType(eventType) ||
            capacity <= 0
        ) {
            return false;
        }

        this.events.set(eventId, {
            eventId,
            eventType: eventType as EventType,
            capacity,
            requirements,

            registered: new Map(),
            waitlist: []
        });

        return true;
    }

    // Does 2 things:
        // Checks arguments:
            // If event exists
            // If skill level high enough
            // if user already registered
            // If requirement and skillLevel exists
            // If capacity is there
        // returns 0 if successfully registered 
        // returns waitlist length 

    registerParticipant(
        eventId: string,
        participantId: string,
        email: string,
        skillLevel: string
    ): number {

        const event = this.events.get(eventId);

        if (!event) {
            return -1;
        }

        if (!this.isValidSkillLevel(skillLevel)) {
            return -1;
        }

        if (
            event.registered.has(participantId) ||
            event.waitlist.some(
                p => p.participantId === participantId
            )
        ) {
            return -1;
        }

        const isValid = this.satisfiesRequirements(
            event,
            email,
            skillLevel
        );

        if (!isValid) {
            return -1;
        }

        const participant: Participant = {
            participantId,
            email,
            skillLevel: skillLevel as SkillLevel
        };

        if (event.registered.size < event.capacity) {

            event.registered.set(
                participantId,
                participant
            );

            return 0;
        }

        event.waitlist.push(participant);

        return event.waitlist.length;
    }




    // Does 3 things:
        // Edge cases:
            // does event exist
            // 
        // delete user
        // move from waitlist and push onto participant list
        // return true
    cancelRegistration(
        eventId: string,
        participantId: string
    ): boolean {

        const event = this.events.get(eventId);

        if (!event) {
            return false;
        }

        if (event.registered.has(participantId)) {

            event.registered.delete(participantId);

            if (event.waitlist.length > 0) {

                const promoted =
                    event.waitlist.shift()!;

                event.registered.set(
                    promoted.participantId,
                    promoted
                );
            }

            return true;
        }

        const waitlistIndex =
            event.waitlist.findIndex(
                p => p.participantId === participantId
            );

        if (waitlistIndex !== -1) {

            event.waitlist.splice(waitlistIndex, 1);

            return true;
        }

        return false;
    }

    findRegisteredEvents(
        participantId: string
    ): string[] {

        const result: string[] = [];

        for (const [eventId, event] of this.events) {

            if (event.registered.has(participantId)) {
                result.push(eventId);
            }
        }

        result.sort();

        return result;
    }
}