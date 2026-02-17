// Landmark Indices
export const LANDMARKS = {
    LEFT_EYE: [33, 160, 158, 133, 153, 144],
    RIGHT_EYE: [362, 385, 387, 263, 373, 380],
    MOUTH: [78, 308, 13, 14] // Left, Right, Top, Bottom
};

export const THRESHOLDS = {
    EAR_CLOSED: 0.25,      // Eye Aspect Ratio < 0.25 = Closed
    MAR_YAWN: 0.5,         // Mouth Aspect Ratio > 0.5 = Yawning
    CLOSE_TIME_ALARM: 3000,// 3 seconds
    YAWN_WINDOW: 5 * 60 * 1000,
    YAWN_COUNT_ALARM: 5
};

export function getDistance(p1, p2) {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

export function calculateEAR(landmarks, indices) {
    const p1 = landmarks[indices[0]];
    const p2 = landmarks[indices[1]];
    const p3 = landmarks[indices[2]];
    const p4 = landmarks[indices[3]];
    const p5 = landmarks[indices[4]];
    const p6 = landmarks[indices[5]];

    const topDist = getDistance(p2, p6);
    const bottomDist = getDistance(p3, p5);
    const horzDist = getDistance(p1, p4);

    return (topDist + bottomDist) / (2.0 * horzDist);
}

export function calculateMAR(landmarks, indices) {
    const pLeft = landmarks[indices[0]];
    const pRight = landmarks[indices[1]];
    const pTop = landmarks[indices[2]];
    const pBottom = landmarks[indices[3]];

    const verticalDist = getDistance(pTop, pBottom);
    const horizontalDist = getDistance(pLeft, pRight);

    return verticalDist / horizontalDist;
}
