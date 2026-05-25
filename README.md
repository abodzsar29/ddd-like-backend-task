# Swiss B2C Travel Marketplace Associate Software Engineer Interview Task - Event Registration System
**Backend Systems and Data Structures Assessment**

Please solve the following task.

- Submit your solution as a `.ts` file containing code written in **TypeScript**.

---

## Design Note

This task is closer to **domain-driven design**.

The implementation is organized around domain concepts such as:

- `EventRegistrationSystem`
- `EventData`
- `Participant`
- `EventType`
- `SkillLevel`

The core logic is also based on business rules, including:

- registration
- eligibility validation
- waitlisting
- automatic promotion from the waitlist

That makes the model conceptually **domain-centered**.

At the same time, this is not a full DDD implementation, because most behavior is concentrated in a single service class rather than in rich domain entities. In a larger production system, this would typically be expanded further with richer domain objects, clearer aggregate boundaries, repository abstractions, and separate application use-case handlers.

---

## Problem Overview

Implement an **Event Registration System** that manages different event types, validates participant eligibility, handles registrations and waitlists, and supports simple participant analytics.

The system processes commands through standard input and outputs results to standard output.

---

## Event Types

The system supports three event types with different registration requirements:

1. **CONFERENCE**
   Requires a business email address.

   A business email must contain either:
   - `@company`
   - `@business`

2. **WORKSHOP**
   Requires a minimum skill level.

3. **WEBINAR**
   Has no registration restrictions.

---

## Functional Requirements

Your implementation must support:

1. **Event Creation**
   Create events with an ID, type, capacity, and optional requirements.

2. **Participant Registration**
   Register participants if they satisfy the event rules and capacity is available.

3. **Waitlist Handling**
   If an event is full, eligible participants should be placed on a waitlist.

4. **Cancellation**
   Cancel registered or waitlisted participants.

5. **Automatic Promotion**
   When a registered participant cancels, the first participant on the waitlist must be promoted automatically.

6. **Participant Lookup**
   Return all event IDs where a participant is successfully registered.

---

## Methods to Implement

### `addEvent(eventId, eventType, capacity, requirements)`
Returns:
- `true` if the event is created successfully
- `false` if the ID is duplicate or the parameters are invalid

### `registerParticipant(eventId, participantId, email, skillLevel)`
Returns:
- `0` for successful registration
- positive number for waitlist position
- `-1` for failure

### `cancelRegistration(eventId, participantId)`
Returns:
- `true` if cancellation succeeds
- `false` otherwise

### `findRegisteredEvents(participantId)`
Returns:
- a sorted array of event IDs where the participant is registered
- waitlisted events must **not** be included

---

## Input Format

Each line contains one command with space-separated parameters:

```text
addEvent <eventId> <eventType> <capacity> <requirements>
registerParticipant <eventId> <participantId> <email> <skillLevel>
cancelRegistration <eventId> <participantId>
findRegisteredEvents <participantId>
```

---

## Requirements Parameter

Possible forms:

- Empty:
  `""`

- Business email:
  `"business_email"`

- Skill level:
  `"skill_level:BEGINNER"`
  `"skill_level:INTERMEDIATE"`
  `"skill_level:ADVANCED"`

- Multiple requirements:
  `"business_email,skill_level:INTERMEDIATE"`

---

## Example

### Sample Input

```text
addEvent CONF001 CONFERENCE 100 business_email
addEvent WORK001 WORKSHOP 20 skill_level:BEGINNER
addEvent WEB001 WEBINAR 500
registerParticipant CONF001 P001 john@company.com BEGINNER
findRegisteredEvents P001
```

### Sample Output

```text
true
true
true
0
[CONF001]
```

---

## Business Rules

1. A participant cannot be registered or waitlisted twice for the same event.
2. Waitlist handling must follow **FIFO** ordering.
3. Validation must happen **before** registration or waitlisting.
4. Only valid event types and skill levels may be accepted.
5. Event capacity must be a positive integer.

---

## Constraints

- Event IDs are unique.
- Supported event types are:
  - `CONFERENCE`
  - `WORKSHOP`
  - `WEBINAR`
- Supported skill levels are:
  - `BEGINNER`
  - `INTERMEDIATE`
  - `ADVANCED`

---

## Suggested Template

```ts
class EventRegistrationSystem {
  addEvent(
    eventId: string,
    eventType: string,
    capacity: number,
    requirements: string[]
  ): boolean {
    return false;
  }

  registerParticipant(
    eventId: string,
    participantId: string,
    email: string,
    skillLevel: string
  ): number {
    return -1;
  }

  cancelRegistration(
    eventId: string,
    participantId: string
  ): boolean {
    return false;
  }

  findRegisteredEvents(participantId: string): string[] {
    return [];
  }
}
```

## Repository Note

The current implementation for this task can be found in `solution.ts`.

