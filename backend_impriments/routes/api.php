<?php

use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\StatisticController;
use App\Http\Controllers\ConsumableStatisticsController;
use App\Http\Controllers\Admin\AnalyticsController;








Route::post('/login', [AdminController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/register_chef_materiel', [AdminController::class, "register_chef_materiel"]);
    
    Route::post('/register_utilisateur', [AdminController::class, "register_utilisateur"]);
    
    Route::post('/Ajouter_Site', [AdminController::class, "Ajouter_Site"]);
     Route::post('/register_technicien
', [AdminController::class, "register_technicien"]);
    
    Route::get('/getSites', [AdminController::class, 'getSites']);
        Route::get('/get_users', [AdminController::class, 'get_users']);
        Route::delete('/delete_user/{user}', [AdminController::class, 'delete_user']);
        Route::put('/update_user/{user}', [AdminController::class, 'update_user']);
        Route::get("/total_users",[AdminController::class,"total_users"]) ;
        Route::get("/total_admins",[AdminController::class,"total_admins"]) ;
        Route::get('/total_techniciens',[AdminController::class,"total_techniciens"]);

        Route::get('/getConnectedUserSite',[AdminController::class ,"getConnectedUserSite"]) ;
        Route::get('/getUsersOfMySite',[AdminController::class ,"getUsersOfMySite"]);
        Route::post('/createPrinter',[AdminController::class,"createPrinter"]) ;
        Route::get('/all_users_for_responsable',[AdminController::class,"all_users_for_responsable"]) ;
        Route::get('/getPrintersForResponsable',[AdminController::class,"getPrintersForResponsable"]) ;
            Route::get('/getMyPrinters',    [AdminController::class, 'getMyPrinters']);
                Route::get('/getMyIncidents',   [AdminController::class, 'getMyIncidents']);
                    Route::post('/declareIncident', [AdminController::class, 'declareIncident']);
                    Route::get('/fetch_incidents_requests',[AdminController::class,"fetch_incidents_requests"]);
                    Route::put('/update_incident_status/{incidentRequest}', [AdminController::class, 'update_incident_status']);
            Route::get('/fetch_techniciens',[AdminController::class,"fetch_techniciens"]) ;
            Route::post('/storeExternalProvider',[AdminController::class,"storeExternalProvider"]) ;
            Route::get('/fetchExternalProviders',[AdminController::class,"fetchExternalProviders"]) ;
            Route::post('/store_consomabke',[AdminController::class,"store_consomabke"]);
            Route::get('/dashboardStats',[StatisticController::class,"dashboardStats"]);
                Route::get('/incidentEvolution', [StatisticController::class, 'incidentEvolution']);
                Route::get('/interventionStats',[StatisticController::class,"interventionStats"]) ;
                Route::post('/create_intervention', [AdminController::class, 'createIntervention']);
                  Route::post('/add_intervention_parts', [AdminController::class, 'addInterventionParts']);
                  Route::get('/getPrinterCountByVille',[StatisticController::class,'getPrinterCountByVille']) ;
                      Route::get('analytics', [AnalyticsController::class, 'index']);

                
                  

             Route::get('/consumables/statistics', [ConsumableStatisticsController::class, 'dashboard_statistics']
);






       
       



});



