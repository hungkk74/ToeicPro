package com.toeic.exam.service.util;

/**
 * Converts correct-answer counts to TOEIC Listening/Reading scaled scores (5 - 495 per section, 10 - 990 total).
 * ETS equates each test form and publishes no official table; values follow the widely used PREP reference table
 * (index = correct answers out of 100). Sections with fewer than 100 questions are normalized to 100 before lookup.
 */
public final class ToeicScoreConverter {

    private static final int[] LISTENING = {
        5, 5, 5, 5, 5, 5, 5, 5, 5, 5, //  0 -  9
        5, 5, 5, 5, 5, 5, 5, 5, 10, 15, // 10 - 19
        20, 25, 30, 35, 40, 45, 50, 55, 60, 70, // 20 - 29
        80, 85, 90, 95, 100, 105, 115, 125, 135, 140, // 30 - 39
        150, 160, 170, 175, 180, 190, 200, 205, 215, 220, // 40 - 49
        225, 230, 235, 245, 255, 260, 265, 275, 285, 290, // 50 - 59
        295, 300, 310, 320, 325, 330, 335, 340, 345, 350, // 60 - 69
        355, 360, 365, 370, 375, 385, 395, 400, 405, 415, // 70 - 79
        420, 425, 430, 435, 440, 445, 455, 460, 465, 475, // 80 - 89
        480, 485, 490, 495, 495, 495, 495, 495, 495, 495, // 90 - 99
        495, // 100
    };

    private static final int[] READING = {
        5, 5, 5, 5, 5, 5, 5, 5, 5, 5, //  0 -  9
        5, 5, 5, 5, 5, 5, 5, 5, 5, 5, // 10 - 19
        5, 5, 10, 15, 20, 25, 30, 35, 40, 45, // 20 - 29
        55, 60, 65, 70, 75, 80, 85, 90, 95, 105, // 30 - 39
        115, 120, 125, 130, 135, 140, 145, 155, 160, 170, // 40 - 49
        175, 185, 195, 205, 210, 215, 220, 230, 240, 245, // 50 - 59
        250, 255, 260, 270, 275, 280, 285, 290, 295, 295, // 60 - 69
        300, 310, 315, 320, 325, 330, 335, 340, 345, 355, // 70 - 79
        360, 370, 375, 385, 390, 395, 405, 415, 420, 425, // 80 - 89
        435, 440, 450, 455, 460, 470, 475, 485, 485, 490, // 90 - 99
        495, // 100
    };

    private ToeicScoreConverter() {}

    /** Returns 0 when the exam has no Listening section (totalQuestions = 0). */
    public static int toListeningScore(int correct, int totalQuestions) {
        return lookup(LISTENING, correct, totalQuestions);
    }

    /** Returns 0 when the exam has no Reading section (totalQuestions = 0). */
    public static int toReadingScore(int correct, int totalQuestions) {
        return lookup(READING, correct, totalQuestions);
    }

    private static int lookup(int[] table, int correct, int totalQuestions) {
        if (totalQuestions <= 0) {
            return 0;
        }
        return table[(int) Math.round(Math.clamp(correct, 0, totalQuestions) * 100.0 / totalQuestions)];
    }
}
