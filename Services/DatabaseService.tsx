import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, query, where, GeoPoint, onSnapshot, setDoc, orderBy, limit, writeBatch } from 'firebase/firestore';
import { db } from '../Components/Firestore';
import * as turf from '@turf/turf'; // Import Turf for geometry math

// --- Global User State (Debug/Simple Auth) ---
let currentUser: any = null;

export const getCurrentUser = () => currentUser;

export const setCurrentUser = async (userId: string) => {
	try {
		const userRef = doc(db, "users", userId);
		const userSnap = await getDoc(userRef);
		
		if (userSnap.exists()) {
			currentUser = { id: userSnap.id, ...userSnap.data() };
		} else {
			console.warn(`User ${userId} not found in DB, setting local ID only.`);
			currentUser = { id: userId };
		}
		console.log("Global User Set:", currentUser);
		return currentUser;
	} catch (error) {
		console.error("Error setting current user:", error);
		currentUser = { id: userId }; // fallback
		return currentUser;
	}
};

// --- User Operations ---

export const fetchAllUsers = async () => {
	try {
		const querySnapshot = await getDocs(collection(db, "users"));
		const users: any[] = [];
		querySnapshot.forEach((doc) => {
			users.push({ id: doc.id, ...doc.data() });
		});
		return users;
	} catch (error) {
		console.error("Error fetching users:", error);
		throw error;
	}
};

export const addUser = async (userData: any) => {
	try {
		const docRef = await addDoc(collection(db, "users"), userData);
		console.log("User added with ID: ", docRef.id);
		return docRef.id;
	} catch (error) {
		console.error("Error adding user:", error);
		throw error;
	}
};

export const createUser = async (userId: string) => {
	try {
		const userRef = doc(db, "users", userId);
		await setDoc(userRef, {
			username: userId,
			createdAt: new Date(),
			userClan: null
		});
		console.log("User created with ID: ", userId);
		return userId;
	} catch (error) {
		console.error("Error creating user:", error);
		throw error;
	}
};

export const updateUser = async (userId: string, data: any) => {
	try {
		const userRef = doc(db, "users", userId);
		await updateDoc(userRef, data);
		console.log("User updated successfully");
	} catch (error) {
		console.error("Error updating user:", error);
		throw error;
	}
};

export const savePushToken = async (userId: string, token: string) => {
    try {
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, { pushToken: token });
        console.log("Push token saved for user:", userId);
    } catch (error) {
        console.error("Error saving push token:", error);
    }
};

// --- Clan Operations ---

export const addClan = async (clanID: string) => {
	try {
		const docRef = await addDoc(collection(db, "clans"), {
			clanID: clanID,
			colorHex: getClanColor(clanID),
			createdAt: new Date(),
			members: [],
			area: 0,
			description: ""
		});
		console.log("Clan added with ID: ", docRef.id);
		
		{ /* create relay for clan */ }

		const relayRef = await addDoc(collection(db, "relays"), {
			clanId: docRef.id,
			msgLog: []
		});
		console.log("Relay created for clan with ID: ", relayRef.id);

		return docRef.id;
		
	} catch (error) {
		console.error("Error adding clan:", error);
		throw error;
	}
};

export const getClan = async (clanDocId: string) => {
	try {
		const docRef = doc(db, "clans", clanDocId);
		const docSnap = await getDoc(docRef);
		if (docSnap.exists()) {
			return { id: docSnap.id, ...docSnap.data() };
		} else {
			console.log("No such clan!");
			return null;
		}
	} catch (error) {
		console.error("Error getting clan:", error);
		throw error;
	}
};

export const fetchAllClans = async () => {
	try {
		const querySnapshot = await getDocs(collection(db, "clans"));
		const clans: any[] = [];
		querySnapshot.forEach((doc) => {
			clans.push({ id: doc.id, ...doc.data() });
		});
		return clans;
	} catch (error) {
		console.error("Error fetching clans:", error);
		throw error;
	}
};

const getClanColor = (clanID: string) => {
    let hash = 0;
    for (let i = 0; i < clanID.length; i++) {
        hash = clanID.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).slice(-2);
    }
    return color;
}

// --- Clan Membership Operations ---

export const addUserToClan = async (userId: string, clanDocId: string) => {
	try {
		const clanRef = doc(db, "clans", clanDocId);
		const userRef = doc(db, "users", userId);
		
		const clanSnap = await getDoc(clanRef);
		if (clanSnap.exists()) {
			const clanData = clanSnap.data();
			const updatedMembers = clanData.members ? [...clanData.members, userRef] : [userRef];
			
			await updateDoc(clanRef, { members: updatedMembers });
			await updateDoc(userRef, { userClan: clanRef });
			
			console.log(`User ${userId} added to clan ${clanDocId}`);
		} else {
			console.log("No such clan to add user to!");
		}
	} catch (error) {
		console.error("Error adding user to clan:", error);
		throw error;
	}
};

export const removeUserFromClan = async (userId: string, clanDocId: string) => {
	try {
		const clanRef = doc(db, "clans", clanDocId);
		const userRef = doc(db, "users", userId);
		const clanSnap = await getDoc(clanRef);
		
		if (clanSnap.exists()) {
			const clanData = clanSnap.data();
			const updatedMembers = clanData.members.filter((member: any) => {
				if (typeof member === 'string') return member !== userId;
				return member.id !== userId;
			});
			
			await updateDoc(clanRef, { members: updatedMembers });
			await updateDoc(userRef, { userClan: null });
			
			console.log(`User ${userId} removed from clan ${clanDocId}`);
		} else {
			console.log("No such clan to remove user from!");
		}
	} catch (error) {
		console.error("Error removing user from clan:", error);
		throw error;
	}
};

export const fetchUserClan = async (userId: string) => {
	try {
		const userRef = doc(db, "users", userId);
		const userSnap = await getDoc(userRef);
		
		if (userSnap.exists()) {
			const userData = userSnap.data();
			if (userData.userClan) {
				const clanSnap = await getDoc(userData.userClan);
				if (clanSnap.exists()) {
					return { id: clanSnap.id, ...(clanSnap.data() as any) };
				}
			}
		}
		return null;
	} catch (error) {
		console.error("Error fetching user clan:", error);
		throw error;
	}
};

export const checkUserIsInClan = async (userId: string, clanDocId?: string) => {
	try {
		const userRef = doc(db, "users", userId);
		const userSnap = await getDoc(userRef);
		
		if (userSnap.exists()) {
			const userData = userSnap.data();
			const userClan = userData.userClan;

			if (!userClan) return false;

			if (clanDocId) {
				return userClan.id === clanDocId;
			} else {
				return true;
			}
		}
		return false;
	} catch (error) {
		console.error("Error checking user clan membership:", error);
		throw error;
	}
};

// --- Territory Operations ---

// Helper function to check for overlaps
const checkEncroachment = async (newTerritoryId: string, newPath: { latitude: number; longitude: number }[], userId: string) => {
    try {
        // convert to turf polygon
        const newCoords = newPath.map(p => [p.longitude, p.latitude]);
        // loop
        if (newCoords[0][0] !== newCoords[newCoords.length - 1][0] || newCoords[0][1] !== newCoords[newCoords.length - 1][1]) {
            newCoords.push(newCoords[0]);
        }
        const newPoly = turf.polygon([newCoords]);

        // existing territories to check against
        const allTerritories = await fetchAllTerritories();

        for (const territory of allTerritories) {
            if (territory.id === newTerritoryId || territory.ownedBy === userId) continue;

            if (!territory.path || territory.path.length < 3) continue;
            
            const existingCoords = territory.path.map((p: any) => [p.longitude, p.latitude]);
            // loop
            if (existingCoords[0][0] !== existingCoords[existingCoords.length - 1][0] || existingCoords[0][1] !== existingCoords[existingCoords.length - 1][1]) {
                existingCoords.push(existingCoords[0]);
            }
            
            try {
                const existingPoly = turf.polygon([existingCoords]);

                // 3. Check Intersection
                const intersection = turf.intersect(turf.featureCollection([newPoly, existingPoly]));

                if (intersection) {
                    console.log(`Encroachment detected on territory ${territory.id} owned by ${territory.ownedBy}`);
                    
					createNotification(territory.ownedBy, false, `Your territory is being encroached upon by another user.`);
                }
            } catch (err) {
                // Handle invalid geometries (self-intersecting polygons, etc)
                console.warn("Geometry error checking overlap:", err);
            }
        }
    } catch (error) {
        console.error("Error checking encroachment:", error);
    }
};

export const saveTerritory = async (userId: string, runPath: { latitude: number; longitude: number }[], area: number, distance: number, time: number) => {
	try {
		// Convert runPath array to a map of GeoPoints
		const pathMap: { [key: string]: GeoPoint } = {};
		runPath.forEach((point, index) => {
			pathMap[index.toString()] = new GeoPoint(point.latitude, point.longitude);
		});

		const userClan = await fetchUserClan(userId);

		const territoryData = {
			ownedBy: userId,
			factionID: userClan?.id || null,
			colorHex: userClan?.colorHex || '#808080',
			path: pathMap,
			area: area,
			createdAt: new Date()
		};

		const docRef = await addDoc(collection(db, "territories"), territoryData);
		console.log("Territory saved with ID: ", docRef.id);

		await saveRunActivity(userId, distance, time, docRef.id);

        checkEncroachment(docRef.id, runPath, userId);

		return docRef.id;
	} catch (error) {
		console.error("Error saving territory:", error);
		throw error;
	}
};

export const fetchAllTerritories = async () => {
	try {
		const querySnapshot = await getDocs(collection(db, "territories"));
		const territories: any[] = [];
		querySnapshot.forEach((doc) => {
			const data = doc.data();
			const pathArray: { latitude: number; longitude: number }[] = [];
			if (data.path) {
				const sortedKeys = Object.keys(data.path).sort((a, b) => parseInt(a) - parseInt(b));
				sortedKeys.forEach(key => {
					const point = data.path[key];
					pathArray.push({ latitude: point.latitude, longitude: point.longitude });
				});
			}
			territories.push({ id: doc.id, ...data, path: pathArray });
		});
		return territories;
	} catch (error) {
		console.error("Error fetching territories:", error);
		throw error;
	}
};

export const fetchRecentTerritoriesFromFaction = async (factionID: string, days: number) => {
	try{
		const startDate = new Date();
		startDate.setDate(startDate.getDate() - days);

		const q = query(
			collection(db, "territories"),
			where("createdAt", ">=", startDate),
			where("factionID", "==", factionID)
		);

		const querySnapshot = await getDocs(q);
		const territories: any[] = [];

		querySnapshot.forEach((doc) => {
			const data = doc.data();
			territories.push({ id: doc.id, ...data });
		});

		return territories;
	}
	catch (error) {
		console.error("Error fetching recent territories:", error);
		throw error;
	}
};

export const fetchRecentUserTerritories = async (userId: string, days: number) => {
	try{
		const startDate = new Date();
		startDate.setDate(startDate.getDate() - days);
		const q = query(
			collection(db, "territories"),
			where("ownedBy", "==", userId),
			where("createdAt", ">=", startDate)
		);
		const querySnapshot = await getDocs(q);
		const territories: any[] = [];
		querySnapshot.forEach((doc) => {
			const data = doc.data();
			territories.push({ id: doc.id, ...data });
		});
		return territories;
	}
	catch (error) {
		console.error("Error fetching recent user territories:", error);
		throw error;
	}
};

export const fetchTerritoryFactionOwner = async (territoryId: string) => {
	try {
		const territoryRef = doc(db, "territories", territoryId);
		const territorySnap = await getDoc(territoryRef);
		if (territorySnap.exists()) {
			const territoryData = territorySnap.data();
			if (territoryData.factionID) {
				const clanSnap = await getDoc(doc(db, "clans", territoryData.factionID));
				if (clanSnap.exists()) {
					return { id: clanSnap.id, ...(clanSnap.data() as any) };
				}
			}
		}
		return null;
	} catch (error) {
		console.error("Error fetching territory faction owner:", error);
		throw error;
	}
};

export const fetchTerritoryColor = async (territoryId: string) => { 
	try {
		fetchTerritoryFactionOwner(territoryId).then(clan => {
		if (clan && clan.colorHex) {
			return clan.colorHex;
		} else {
			return '128, 128, 128'; 
		}
	});
	} catch (error) {
		console.error("Error fetching territory color:", error);
		throw error;
	}
}


// --- Relay/Chat Operations ---

export const subscribeToClanRelay = (clanId: string, onUpdate: (messages: any[]) => void) => {
	const q = query(collection(db, "relays"), where("clanId", "==", clanId));
	
	const unsubscribe = onSnapshot(q, (querySnapshot) => {
		if (!querySnapshot.empty) {
			const docData = querySnapshot.docs[0].data();
			if (docData.msgLog) {
				onUpdate(docData.msgLog);
			} else {
				onUpdate([]);
			}
		} else {
			console.log("No relay found for clan:", clanId);
			onUpdate([]);
		}
	}, (error) => {
		console.error("Error subscribing to relay:", error);
	});

	return unsubscribe;
};

export const sendMessageToRelay = async (clanId: string, message: any) => {
	try {
		const q = query(collection(db, "relays"), where("clanId", "==", clanId));
		const querySnapshot = await getDocs(q);
		
		if (!querySnapshot.empty) {
			const relayDoc = querySnapshot.docs[0];
			const relayRef = doc(db, "relays", relayDoc.id);
			const currentMsgLog = relayDoc.data().msgLog || [];
			
			await updateDoc(relayRef, {
				msgLog: [...currentMsgLog, message]
			});
		} else {
			console.error("No relay found to send message to");
		}
	} catch (error) {
		console.error("Error sending message:", error);
		throw error;
	}
};

// Activity Operations

export const saveRunActivity = async (userId: string, distance: number, time: number, territoryId: string) => {
	try {
		const data = {
			user: userId,
			date: new Date(),
			distance: distance,
			time: time,
			territoryId: territoryId
		};

		const docRef = await addDoc(collection(db, "activities"), data);
		console.log("Activity saved with ID: ", docRef.id);
		return docRef.id;
	} catch (error) {
		console.error("Error saving activity:", error);
		throw error;
	}
};

export const retrieveUserActivities = async (userId: string, limitNum: number = 20) => {
	try {
		const q = query(
			collection(db, "activities"),
			where("user", "==", userId),
			orderBy("date", "desc"),
			limit(limitNum)
		);

		const querySnapshot = await getDocs(q);
		const activities: any[] = [];
		querySnapshot.forEach((doc) => {
			const data = doc.data();
			const date = data.date && data.date.toDate ? data.date.toDate() : new Date();
			activities.push({ id: doc.id, ...data, date: date });
		});
		return activities;
	} catch (error) {
		console.error("Error fetching user activities:", error);
		throw error;
	}
};

export const fetchSocialFeedActivities = async () => {
	try {
		const q = query(collection(db, "activities"), orderBy("date", "desc"), limit(25));
		const querySnapshot = await getDocs(q);
		
		const fetchedPosts = await Promise.all(querySnapshot.docs.map(async (docSnap) => {
			const data = docSnap.data();
			let username = "Unknown Runner";
			
			if (data.user) {
				try {
					const userDoc = await getDoc(doc(db, "users", data.user));
					if (userDoc.exists()) {
						const userData = userDoc.data();
						username = userData.username || data.user;
					} else {
						username = data.user;
					}
				} catch (e) {
					console.warn("Error fetching user", e);
				}
			}

			// Format time
			const ms = data.time || 0;
			const totalSeconds = Math.floor(ms / 1000);
			const m = Math.floor(totalSeconds / 60);
			const s = totalSeconds % 60;
			const timeString = `${m}:${s.toString().padStart(2, '0')}`;

			return {
				id: docSnap.id,
				friendName: username,
				distance: data.distance || 0,
				time: timeString,
				territoryId: data.territoryId || data.territoryID  || null
			};
		}));
		
		return fetchedPosts;
	} catch (error) {
		console.error("Error fetching social feed:", error);
		throw error;
	}
};

// Notification Operations 

export const createNotification = async (recipientID: string, important: boolean, content: string) => {
	try {
		const data = {
			recipientID: recipientID,
			important: important,
			content: content,
			timestamp: new Date()
		};

		const docRef = await addDoc(collection(db, "notifs"), data);
		console.log("Notification created with ID: ", docRef.id);
		return docRef.id;

	} catch (error) {
		console.error("Error creating notification:", error);
		throw error;
	}
}

export const deleteNotification = async (notificationId: string) => {
	try {
		const notificationRef = doc(db, "notifs", notificationId);	
		await deleteDoc(notificationRef);
		console.log("Notification deleted with ID: ", notificationId);
	} catch (error) {
		console.error("Error deleting notification:", error);
		throw error;
	}
};

export const fetchNotifications = async (userId: string) => {
    try {
        const q = query(
            collection(db, "notifs"),
            where("recipientID", "==", userId),
            orderBy("timestamp", "desc")
        );
        const querySnapshot = await getDocs(q);
        const notifications: any[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            notifications.push({ id: doc.id, ...data, message: data.content });
        });
        return notifications;
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return [];
    }
};

export const clearNotifications = async (userId: string) => {
    try {
        const q = query(collection(db, "notifs"), where("recipientID", "==", userId));
        const querySnapshot = await getDocs(q);
        
        const batch = writeBatch(db);
        querySnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });
        
        await batch.commit();
        console.log("All notifications cleared for user:", userId);
    } catch (error) {
        console.error("Error clearing notifications:", error);
        throw error;
    }
};
