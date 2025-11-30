import { useUser } from '@clerk/clerk-expo';
import { useEffect } from 'react';
import { createStudent } from './createStudent';

/**
 * Hook để tự động tạo student document cho user mới sau OAuth
 * Sử dụng trong component để đảm bảo user đã được load
 */
export function useCreateStudentOnMount(shouldCreate: boolean) {
    const { user, isLoaded } = useUser();

    useEffect(() => {
        if (!shouldCreate || !isLoaded || !user) {
            return;
        }

        const createStudentAsync = async () => {
            try {
                const email = user.primaryEmailAddress?.emailAddress;
                const userId = user.id;

                console.log('Creating student with:', { email, userId });

                if (email && userId) {
                    const firstName = user.firstName || '';
                    const lastName = user.lastName || '';
                    const fullName = firstName && lastName
                        ? `${firstName} ${lastName}`
                        : firstName || '';

                    await createStudent({
                        userId: userId,
                        email: email,
                        name: fullName || undefined,
                        avatar: user.imageUrl || undefined,
                    });
                    console.log('Student created successfully');
                } else {
                    console.warn('Missing email or userId:', { email, userId });
                }
            } catch (error) {
                console.error('Failed to create student:', error);
            }
        };

        createStudentAsync();
    }, [shouldCreate, isLoaded, user]);
}
