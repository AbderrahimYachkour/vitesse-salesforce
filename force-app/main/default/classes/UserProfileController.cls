public with sharing class UserProfileController {

    @AuraEnabled(cacheable=true)
    public static String getUserProfile() {
        User u = [SELECT Profile.Name 
                  FROM User 
                  WHERE Id = :UserInfo.getUserId()];
        return u.Profile.Name;
    }
}