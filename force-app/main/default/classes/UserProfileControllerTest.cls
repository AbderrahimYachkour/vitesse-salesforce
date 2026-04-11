@isTest
public class UserProfileControllerTest {

    @isTest
    static void testGetUserProfile() {
        Test.startTest();
        String profileName = UserProfileController.getUserProfile();
        Test.stopTest();
        System.assertNotEquals(null, profileName, 'Le profil ne doit pas être null');
    }
}