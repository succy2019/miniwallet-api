import { IsString } from 'class-validator'; 
// This defines what data we need when someone tries to create a wallet

export class CreateWalletDto {


    @IsString()
    name: string;

    @IsString()
    acctno: string;

}